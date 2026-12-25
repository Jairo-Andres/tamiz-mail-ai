"""Orden de decisión del lado de la API: barrera, caché, modelo local, LLM y revisión."""
import logging
import re
from datetime import timedelta

from sqlalchemy import delete, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from . import busqueda, cola, cuentas, llm
from .categorias import NO_SE, REVISAR, Categoria, activas, categorias, de_cuenta
from .config import ajustes
from .db import Decision, LlmCall, McpItem, Pending, Run, Thread, ahora
from .esquemas import Item, Resultado, RunRef

log = logging.getLogger("tamiz")
# Segunda barrera: si Apps Script no enmascaró bien, aquí se detiene.
SIN_ENMASCARAR = re.compile(r"[\w.+-]+@[\w-]+\.\w|https?://|www\.|\d(?:[ .,-]?\d){6,}", re.I)


def obtener_run(s: Session, cuenta: str, ref: RunRef) -> Run:
    run = s.get(Run, ref.id)
    if not run:
        run = Run(id=ref.id, account=cuenta, mode=ref.mode, started_at=ref.started_at)
        s.add(run)
        try:
            s.commit()
        except IntegrityError:
            s.rollback()
            run = s.get(Run, ref.id)
    if run.account != cuenta:
        raise PermissionError
    return run


def obtener_hilo(s: Session, cuenta: str, item) -> Thread:
    q = select(Thread).where(Thread.account == cuenta, Thread.hash == item.thread_hash)
    hilo = s.scalar(q)
    if not hilo:
        hilo = Thread(account=cuenta, hash=item.thread_hash, last_message_at=item.last_message_at, status="nuevo")
        s.add(hilo)
        try:
            s.flush()
        except IntegrityError:
            s.rollback()
            hilo = s.scalar(q)
    hilo.domain, hilo.last_message_at = item.domain, max(item.last_message_at, hilo.last_message_at)
    if item.gmail_ref:
        hilo.gmail_ref = item.gmail_ref
    s.commit()
    return hilo


def decision_de(s: Session, hilo: Thread, fecha) -> Decision | None:
    return s.scalar(select(Decision).where(Decision.thread_id == hilo.id, Decision.last_message_at == fecha))


def adoptar(s: Session, d: Decision, run: Run) -> bool:
    """Una decisión simulada pasa a la ejecución que la vuelve a usar; una real se queda en la suya."""
    if d.run_id == run.id:
        return True
    if s.get(Run, d.run_id).mode != "simulacion":
        return False
    d.run_id, d.created_at = run.id, ahora()
    return True


def actualizar(s: Session, hilo: Thread, d: Decision, run: Run, item) -> None:
    """Vale lo último que decidió Apps Script, salvo que una persona ya lo haya revisado."""
    propia = adoptar(s, d, run)
    if d.reviewed_at or not (propia or run.mode == "real") or (d.category, d.source) == (item.category, item.source):
        return
    d.category, d.source, d.reason, d.sentiment = item.category, item.source, item.reason[:160], None
    d.priority = de_cuenta(s, hilo.account)[item.category].prioridad
    hilo.status = "revision" if item.category == REVISAR else "decidido"


def limpiar_simulaciones(s: Session, cuenta: str, run: Run | None = None) -> None:
    """Cada ejecución sustituye a las simulaciones anteriores, igual que en la hoja.

    Sin run las quita todas: al cambiar las categorías hay que volver a decidir.
    """
    viejas = select(Run.id).where(Run.account == cuenta, Run.mode == "simulacion", Run.id != (run.id if run else ""))
    sobran = s.execute(select(Decision.id, Decision.thread_id).where(Decision.run_id.in_(viejas), Decision.reviewed_at.is_(None))).all()
    if not sobran:
        return
    nada = {"synchronize_session": False}
    s.execute(delete(Decision).where(Decision.id.in_([d for d, _ in sobran])), execution_options=nada)
    s.execute(delete(Thread).where(
        Thread.id.in_({h for _, h in sobran}),
        *(~select(t.thread_id).where(t.thread_id == Thread.id).exists() for t in (Decision, Pending, McpItem))), execution_options=nada)


def guardar(s: Session, hilo: Thread, run: Run, item, categoria: str, fuente: str, motivo: str,
            sentimiento: str | None = None) -> Decision:
    """La prioridad es siempre la que la persona dio a la categoría."""
    d = Decision(thread_id=hilo.id, run_id=run.id, last_message_at=item.last_message_at, category=categoria,
                 priority=de_cuenta(s, hilo.account)[categoria].prioridad, source=fuente, reason=motivo[:160], sentiment=sentimiento)
    s.add(d)
    s.execute(delete(Pending).where(Pending.thread_id == hilo.id))
    hilo.status = "revision" if categoria == REVISAR else "decidido"
    try:
        s.commit()
    except IntegrityError:
        # Otra petición decidió el mismo mensaje al mismo tiempo: vale la primera.
        s.rollback()
        d = decision_de(s, hilo, item.last_message_at)
    return d


def resolver(s: Session, hilo: Thread, run: Run, item, categoria: str, fuente: str, motivo: str,
             sentimiento: str | None = None) -> Decision:
    """Última comprobación antes de aceptar lo que dijo un modelo."""
    c = de_cuenta(s, hilo.account).get(categoria)
    if not c or not c.activa or c.solo_reglas or categoria in (NO_SE, REVISAR):
        return guardar(s, hilo, run, item, REVISAR, fuente, motivo or "El modelo no está seguro", sentimiento)
    if c.archivar and item.active_signal:
        return guardar(s, hilo, run, item, REVISAR, fuente, "Contradice un indicio de proceso activo", sentimiento)
    return guardar(s, hilo, run, item, categoria, fuente, motivo, sentimiento)


def a_resultado(item_hash: str, d: Decision, en_cache: bool = False) -> Resultado:
    return Resultado(thread_hash=item_hash, status="review" if d.category == REVISAR else "classified", decision_id=d.id,
                     category=d.category, priority=d.priority, source=d.source, reason=d.reason, cached=en_cache)


def clasificar(s: Session, cuenta: str, ref: RunRef, items: list[Item]) -> list[Resultado]:
    a = ajustes()
    run = obtener_run(s, cuenta, ref)
    proveedores = cuentas.obtener(s, cuenta).providers
    cats = activas(de_cuenta(s, cuenta))
    salida: dict[str, Resultado] = {}
    faltan: list[tuple[Item, Thread]] = []
    for item in items:
        if item.thread_hash in salida or any(item.thread_hash == f[0].thread_hash for f in faltan):
            continue
        hilo = obtener_hilo(s, cuenta, item)
        previa = decision_de(s, hilo, item.last_message_at)
        if previa:
            adoptar(s, previa, run)
            s.commit()
            salida[item.thread_hash] = a_resultado(item.thread_hash, previa, True)
            continue
        texto = item.subject + "\n" + item.snippet
        if SIN_ENMASCARAR.search(texto):
            d = guardar(s, hilo, run, item, REVISAR, "revision", "El enmascarado quedó incompleto")
        elif llm.parece_inyeccion(texto, cats):
            d = guardar(s, hilo, run, item, REVISAR, "revision", "Contiene instrucciones dirigidas a la IA")
        else:
            p = s.scalar(select(Pending).where(Pending.thread_id == hilo.id))
            if p and p.attempts >= a.max_intentos:
                d = guardar(s, hilo, run, item, REVISAR, "revision", "La IA no respondió tras varios intentos")
            elif p and not cola.esta_listo(p):
                salida[item.thread_hash] = Resultado(thread_hash=item.thread_hash, status="pending", retry_at=p.next_attempt_at)
                continue
            else:
                faltan.append((item, hilo))
                continue
        salida[item.thread_hash] = a_resultado(item.thread_hash, d)

    # El modelo local solo conoce las categorías iniciales.
    if a.modelo_local and faltan and cats.keys() <= categorias().keys():
        faltan = _con_modelo_local(s, cuenta, run, faltan, salida)
    if "mcp" in proveedores:
        for item, hilo in faltan:
            salida[item.thread_hash] = _dejar_para_mcp(s, run, item, hilo)
        faltan = []
    for i in range(0, len(faltan), a.llm_batch):
        _con_llm(s, run, proveedores, faltan[i:i + a.llm_batch], salida, cats)
    return [salida[i.thread_hash] for i in items]


def _indexar(s: Session, hilo: Thread, item: Item) -> None:
    if not ajustes().rag:
        return
    try:
        busqueda.indexar(s, hilo.id, item.subject + "\n" + item.snippet)
    except llm.ErrorProveedor as e:
        log.warning("hilo sin indexar: %s", e)


def _con_modelo_local(s, cuenta, run, faltan, salida):
    from .modelo_local import predecir
    resto = []
    predicciones = predecir(s, cuenta, [(i.domain, i.subject, i.snippet) for i, _ in faltan])
    for (item, hilo), (categoria, prob) in zip(faltan, predicciones, strict=True):
        if prob < ajustes().modelo_umbral:
            resto.append((item, hilo))
            continue
        d = resolver(s, hilo, run, item, categoria, "modelo", f"Modelo local ({prob:.0%})")
        salida[item.thread_hash] = a_resultado(item.thread_hash, d)
        _indexar(s, hilo, item)
    return resto


def anotar_llamadas(s: Session, cuenta: str, cantidad: int, llamadas: list[dict]) -> None:
    s.add_all(LlmCall(account=cuenta, items=cantidad, **x) for x in llamadas)
    s.commit()


def _con_llm(s, run, proveedores, lote, salida, cats: dict[str, Categoria]):
    datos = [{"id": n, "domain": i.domain, "subject": i.subject, "snippet": i.snippet} for n, (i, _) in enumerate(lote, 1)]
    llamadas: list[dict] = []
    try:
        elecciones = llm.clasificar(proveedores, datos, llamadas, cats)
    except llm.ErrorProveedor as e:
        anotar_llamadas(s, run.account, len(lote), llamadas)
        log.warning("LLM no disponible: %s", e)
        for item, hilo in lote:
            p = cola.programar(s, hilo, str(e))
            salida[item.thread_hash] = Resultado(thread_hash=item.thread_hash, status="pending", retry_at=p.next_attempt_at)
        return
    anotar_llamadas(s, run.account, len(lote), llamadas)
    for n, (item, hilo) in enumerate(lote, 1):
        e = elecciones.get(n)
        if e:
            d = resolver(s, hilo, run, item, e.category, "llm", e.reason, e.sentiment)
        else:
            d = guardar(s, hilo, run, item, REVISAR, "revision", "La respuesta de la IA no pasó la validación")
        salida[item.thread_hash] = a_resultado(item.thread_hash, d)
        _indexar(s, hilo, item)


def _dejar_para_mcp(s, run, item, hilo) -> Resultado:
    vence = ahora() + timedelta(hours=24)
    s.merge(McpItem(thread_id=hilo.id, run_id=run.id, last_message_at=item.last_message_at, subject=item.subject,
                    snippet=item.snippet, active_signal=item.active_signal, expires_at=vence))
    hilo.status = "pendiente"
    s.commit()
    return Resultado(thread_hash=item.thread_hash, status="pending", retry_at=ahora() + timedelta(hours=1))
