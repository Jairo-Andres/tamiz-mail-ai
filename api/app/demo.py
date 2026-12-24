"""Datos de la demo pública: solo los correos inventados de datos/ (RNF06)."""
import hashlib
import json
import random
import threading
import uuid
from datetime import timedelta
from functools import lru_cache

from sqlalchemy import delete, select, update
from sqlalchemy.orm import Session

from .categorias import REVISAR, categorias
from .config import ajustes
from .db import Action, Base, Correction, Decision, Funnel, LlmCall, Rule, Run, Thread, ahora

_candado = threading.Lock()
EMBUDO = {"personal": {"Enviada": 14, "Sin respuesta": 19, "En proceso": 4, "Prueba": 2, "Entrevista": 3, "Oferta": 1, "Rechazada": 8},
          "trabajo": {"Enviada": 3, "Entrevista": 1}}
DUDOSOS_DEL_LLM = {4: "Podría ser una respuesta real o un aviso automático", 12: "No es claro si lo escribió una persona",
                   34: "Habla de cupos, pero no de un empleo ni de una beca", 39: "Falta contexto para saber si es una compra"}
MOTIVOS = {"proceso_activo": "Una empresa responde sobre la candidatura", "postulaciones_enviadas": "Acuse automático de una postulación",
           "alertas_empleo": "Lista automática de vacantes", "estudio_becas": "Tema académico", "pagos_compras": "Seguimiento de una compra",
           "promociones_redes": "Publicidad de un producto"}


@lru_cache
def _correos() -> dict[str, dict]:
    datos = json.loads((ajustes().datos / "correos_prueba.json").read_text("utf-8"))
    return {f"demo-{c['id']}": c for c in datos}


def correo(ref: str) -> dict | None:
    c = _correos().get(ref)
    return c and {"from": c["de"], "subject": c["asunto"], "body": c["cuerpo"]}


def sembrar(s: Session) -> None:
    with _candado:
        _sembrar(s)


def _sembrar(s: Session) -> None:
    for tabla in reversed(Base.metadata.sorted_tables):
        s.execute(delete(tabla))
    azar = random.Random(7)
    inicio = ahora() - timedelta(days=13)
    for cuenta, dias in (("personal", 14), ("trabajo", 6)):
        for dia in range(dias):
            fecha = inicio + timedelta(days=13 - (dias - 1) + dia, minutes=azar.randint(0, 40))
            run = Run(id=str(uuid.UUID(int=azar.getrandbits(128), version=4)), account=cuenta, mode="simulacion" if dia == 0 else "real",
                      started_at=fecha, finished_at=fecha + timedelta(seconds=azar.randint(20, 90)), skipped=azar.randint(20, 45),
                      errors=1 if dia == 8 else 0, total=0, sensitive=0)
            s.add(run)
            s.flush()
            hoy = dia == dias - 1
            refs = list(_correos()) if hoy and cuenta == "personal" else azar.sample(list(_correos()), azar.randint(9, 24))
            for ref in refs:
                _decidir(s, run, ref, _correos()[ref], fecha - timedelta(minutes=azar.randint(1, 600)), azar, hoy)
            for _ in range(azar.randint(1, 3)):
                ok = azar.random() > 0.06
                s.add(LlmCall(account=cuenta, provider="claude", model="haiku", items=azar.randint(1, 5), ok=ok, created_at=fecha,
                              ms=azar.randint(3200, 7800) if ok else 50000, error="" if ok else "tardó demasiado"))
        for estado, n in EMBUDO[cuenta].items():
            s.add(Funnel(account=cuenta, status=estado, total=n))
    s.add(Rule(account="personal", domain="trabajoremoto.example", category="alertas_empleo", active=False, origin="propuesta"))
    s.add(Rule(account="personal", domain="linkedin.com", subject_contains="aniversario laboral", category="promociones_redes", active=True, origin="manual"))
    s.commit()


def _decidir(s, run, ref, c, fecha, azar, hoy) -> None:
    run.total += 1
    if c["via"] == "sensible":
        run.sensitive += 1
        return
    cat, fuente, motivo = c["categoria"], "regla", "Coincide con una regla conocida"
    if c["via"] != "regla":
        fuente = "llm"
        motivo = MOTIVOS.get(cat, "No hay contexto suficiente")
        if c["id"] in DUDOSOS_DEL_LLM and hoy:
            cat, motivo = REVISAR, DUDOSOS_DEL_LLM[c["id"]]
        if c["via"] == "revision":
            fuente, motivo = "revision", "Contiene instrucciones dirigidas a la IA"
    h = hashlib.sha256(f"{run.id}{ref}".encode()).hexdigest()[:40]
    t = Thread(account=run.account, hash=h, gmail_ref=ref, domain=c["de"].rsplit("@", 1)[1].rstrip(">"), last_message_at=fecha,
               status="revision" if cat == REVISAR else "decidido")
    s.add(t)
    s.flush()
    tono = None if fuente != "llm" else "negativo" if c["id"] == 4 else azar.choice(["positivo", "neutral", "neutral"])
    d = Decision(thread_id=t.id, run_id=run.id, last_message_at=fecha, category=cat, priority=categorias()[cat].prioridad,
                 source=fuente, reason=motivo, sentiment=tono, created_at=run.started_at)
    s.add(d)
    s.flush()
    real = run.mode == "real"
    s.add(Action(decision_id=d.id, run_id=run.id, type="label", applied=real))
    if categorias()[cat].archivar:
        s.add(Action(decision_id=d.id, run_id=run.id, type="archive", applied=real))
    if real and not hoy and (cat == REVISAR or azar.random() < 0.3):
        # Revisiones ya hechas: casi todas confirman; alguna corrige.
        correcta = "promociones_redes" if cat == REVISAR else "postulaciones_enviadas" if cat == "alertas_empleo" and azar.random() < 0.2 else cat
        s.add(Correction(decision_id=d.id, previous=cat, correct=correcta, created_at=run.started_at, applied_at=run.started_at))
        d.category, d.reviewed_at = correcta, run.started_at


def deshacer(s: Session, r: Run) -> None:
    r.undone_at = ahora()
    s.execute(update(Action).where(Action.run_id == r.id).values(undone=True))


def sembrar_si_vacia(s: Session) -> None:
    if not s.scalar(select(Run.id).limit(1)):
        sembrar(s)
