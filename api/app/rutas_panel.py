"""Rutas del panel. Todas, salvo el estado y el inicio de sesión, piden sesión."""
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import cuentas, demo, metricas
from .categorias import REVISAR, activas, de_cuenta
from .config import ajustes
from .db import Account, AccountCategories, Action, Correction, Decision, Rule, Run, Thread, ahora, sesion
from .esquemas import CorrectionIn, CuentaIn, LoginIn, RuleIn, RulePatch
from .reglas import proponer_por_correccion
from .seguridad import COOKIE, DURACION_SESION, Panel, crear_sesion, limite_login, panel, verificar_clave

rutas = APIRouter(prefix="/v1", tags=["Panel"])
Sesion = Annotated[Session, Depends(sesion)]
DESCARTADA = "descartada"


@rutas.get("/session")
def estado(request: Request):
    try:
        panel(request)
        dentro = True
    except HTTPException:
        dentro = False
    return {"authenticated": dentro, "demo": ajustes().demo}


@rutas.post("/login")
def login(datos: LoginIn, request: Request, response: Response):
    limite_login.usar("todos")
    a = ajustes()
    if not a.demo and not (a.panel_password_hash and verificar_clave(datos.password, a.panel_password_hash)):
        raise HTTPException(401, "Contraseña incorrecta")
    seguro = request.url.scheme == "https" or request.headers.get("x-forwarded-proto", "").startswith("https")
    response.set_cookie(COOKIE, crear_sesion(), max_age=DURACION_SESION, httponly=True, samesite="strict", secure=seguro)
    return {"authenticated": True, "demo": a.demo}


@rutas.post("/logout")
def logout(response: Response):
    response.delete_cookie(COOKIE)
    return {"authenticated": False}


@rutas.get("/categories", dependencies=[Panel])
def lista_categorias(s: Sesion):
    """by_account: las de cada cuenta. categories: todas juntas, para ver varias cuentas a la vez."""
    todas = sorted(cuentas.nombres(s) | set(s.scalars(select(Run.account).distinct())))
    por_cuenta = {c: de_cuenta(s, c) for c in todas}
    juntas: dict = {}
    for cats in por_cuenta.values():
        for k, c in cats.items():
            if k not in juntas or (c.activa and not juntas[k].activa):
                juntas[k] = c
    return {"categories": list((juntas or de_cuenta(s, "")).values()), "accounts": todas,
            "by_account": {c: list(cats.values()) for c, cats in por_cuenta.items()}}


@rutas.get("/accounts", dependencies=[Panel])
def lista_cuentas(s: Sesion):
    ultima = dict(s.execute(select(Run.account, func.max(Run.finished_at)).group_by(Run.account)).all())
    fijas = set(ajustes().tamiz_accounts)
    filas = {f.name: f for f in s.scalars(select(Account).order_by(Account.name))}
    propias = dict(s.execute(select(AccountCategories.account, AccountCategories.updated_at)).all())
    return {"can_connect": bool(ajustes().session_secret) and not ajustes().demo, "accounts": [{
        "name": n, "managed": n in filas and n not in fijas, "active": n in fijas or n not in filas or filas[n].active,
        "last_run": ultima.get(n), "categories_updated": propias.get(n)} for n in sorted(fijas | set(filas) | set(ultima))]}


@rutas.post("/accounts", dependencies=[Panel], status_code=201)
def conectar_cuenta(datos: CuentaIn, s: Sesion):
    """Conecta otra cuenta sin tocar las variables del servicio. La clave se muestra una sola vez."""
    if ajustes().demo:
        raise HTTPException(403, "La demo no conecta cuentas reales")
    if not ajustes().session_secret:
        raise HTTPException(409, "Falta SESSION_SECRET en el servicio")
    fila = s.get(Account, datos.name)
    if datos.name in ajustes().tamiz_accounts or (fila and fila.active):
        raise HTTPException(409, "Ya existe una cuenta con ese nombre")
    return {"name": datos.name, "secret": cuentas.conectar(s, datos.name)}


def _del_panel(s: Session, nombre: str) -> Account:
    fila = s.get(Account, nombre)
    if not fila or nombre in ajustes().tamiz_accounts:
        raise HTTPException(404, "Esa cuenta no se conectó desde el panel")
    return fila


@rutas.post("/accounts/{name}/key", dependencies=[Panel])
def cambiar_clave(name: str, s: Sesion):
    _del_panel(s, name)
    return {"name": name, "secret": cuentas.conectar(s, name)}


@rutas.delete("/accounts/{name}", dependencies=[Panel], status_code=204)
def desconectar(name: str, s: Sesion):
    """La cuenta deja de poder enviar datos. Su historial se conserva."""
    _del_panel(s, name).active = False
    s.commit()


@rutas.get("/metrics", dependencies=[Panel])
def metrics(s: Sesion, account: str | None = None, days: Annotated[int, Query(ge=1, le=365)] = 30):
    return metricas.calcular(s, account, days)


def _fila(d: Decision, archivado: bool) -> dict:
    t = d.thread
    return {"decision_id": d.id, "account": t.account, "domain": t.domain, "category": d.category, "priority": d.priority,
            "source": d.source, "reason": d.reason, "sentiment": d.sentiment, "last_message_at": d.last_message_at,
            "archived": archivado, "gmail_ref": t.gmail_ref}


@rutas.get("/review", dependencies=[Panel])
def review(s: Sesion, account: str | None = None, scope: Literal["dudosos", "archivados"] = "dudosos",
           limit: Annotated[int, Query(ge=1, le=100)] = 50):
    """dudosos: lo que espera una decisión. archivados: para comprobar que no se archivó nada importante."""
    archivo = select(Action.decision_id).where(Action.type == "archive", Action.applied.is_(True), Action.undone.is_(False))
    q = select(Decision).join(Thread).where(Decision.reviewed_at.is_(None))
    q = q.where(Decision.category == REVISAR) if scope == "dudosos" else q.where(Decision.id.in_(archivo))
    if account:
        q = q.where(Thread.account == account)
    filas = list(s.scalars(q.order_by(Decision.last_message_at.desc()).limit(limit)))
    archivadas = set(s.scalars(archivo.where(Action.decision_id.in_([d.id for d in filas]))))
    return {"items": [_fila(d, d.id in archivadas) for d in filas]}


@rutas.post("/corrections", dependencies=[Panel])
def corregir(datos: CorrectionIn, s: Sesion):
    d = s.get(Decision, datos.decision_id)
    if not d:
        raise HTTPException(404, "No existe esa decisión")
    cats = activas(de_cuenta(s, d.thread.account))
    if datos.category not in cats or datos.category == REVISAR:
        raise HTTPException(422, "Elige una categoría válida")
    previa = d.category
    s.add(Correction(decision_id=d.id, previous=previa, correct=datos.category))
    d.reviewed_at = ahora()
    if previa != datos.category:
        d.category, d.priority = datos.category, cats[datos.category].prioridad
        d.thread.status = "decidido"
    s.commit()
    propuesta = proponer_por_correccion(s, d) if previa != datos.category else None
    return {"ok": True, "proposed_rule": propuesta.id if propuesta else None}


def _otras_categorias(s: Session, r: Rule) -> list[str]:
    """Si el dominio envía varias cosas, el remitente no basta."""
    if not r.domain:
        return []
    return sorted(set(s.scalars(select(Decision.category).join(Thread).where(
        Thread.account == r.account, Thread.domain == r.domain, Decision.category.not_in([r.category, REVISAR])))))


def _regla(s: Session, r: Rule) -> dict:
    return {"id": r.id, "account": r.account, "domain": r.domain, "subject_contains": r.subject_contains, "category": r.category,
            "active": r.active, "origin": r.origin, "also_seen": _otras_categorias(s, r)}


def _comprobar_regla(s: Session, r: Rule) -> None:
    if not r.domain and not r.subject_contains.strip():
        raise HTTPException(422, "La regla necesita un dominio o una palabra del asunto")
    c = de_cuenta(s, r.account).get(r.category)
    if r.active and not (c and c.activa):
        raise HTTPException(422, "Esa categoría ya no está activa en la cuenta")
    if r.active and c.archivar and not r.subject_contains.strip() and _otras_categorias(s, r):
        raise HTTPException(422, "Ese dominio envía correos de varias categorías: añade una palabra del asunto")


@rutas.get("/rules", dependencies=[Panel])
def reglas(s: Sesion, account: str | None = None):
    q = select(Rule).where(Rule.origin != DESCARTADA).order_by(Rule.active, Rule.id.desc())
    return {"rules": [_regla(s, r) for r in s.scalars(q.where(Rule.account == account) if account else q)]}


@rutas.post("/rules", dependencies=[Panel], status_code=201)
def crear_regla(datos: RuleIn, s: Sesion):
    if datos.category not in activas(de_cuenta(s, datos.account)):
        raise HTTPException(422, "Esa categoría no existe en la cuenta")
    r = Rule(account=datos.account, domain=datos.domain.lower().strip(), subject_contains=datos.subject_contains.strip(),
             category=datos.category, active=datos.active, origin="manual")
    _comprobar_regla(s, r)
    s.add(r)
    s.commit()
    return _regla(s, r)


@rutas.patch("/rules/{rule_id}", dependencies=[Panel])
def cambiar_regla(rule_id: int, datos: RulePatch, s: Sesion):
    r = s.get(Rule, rule_id)
    if not r:
        raise HTTPException(404, "No existe esa regla")
    if datos.subject_contains is not None:
        r.subject_contains = datos.subject_contains.strip()
    if datos.active is not None:
        r.active = datos.active
    with s.no_autoflush:
        _comprobar_regla(s, r)
    s.commit()
    return _regla(s, r)


@rutas.delete("/rules/{rule_id}", dependencies=[Panel], status_code=204)
def quitar_regla(rule_id: int, s: Sesion):
    r = s.get(Rule, rule_id)
    if r and r.origin in ("propuesta", "ia"):
        r.active, r.origin = False, DESCARTADA  # Así no se vuelve a proponer.
    elif r:
        s.delete(r)
    s.commit()


@rutas.get("/runs", dependencies=[Panel])
def runs(s: Sesion, account: str | None = None, limit: Annotated[int, Query(ge=1, le=100)] = 30):
    q = select(Run).order_by(Run.started_at.desc()).limit(limit)
    filas = list(s.scalars(q.where(Run.account == account) if account else q))
    archivados = dict(s.execute(select(Action.run_id, func.count()).where(
        Action.type == "archive", Action.applied.is_(True), Action.run_id.in_([r.id for r in filas])).group_by(Action.run_id)).all())
    return {"runs": [{
        "id": r.id, "account": r.account, "mode": r.mode, "started_at": r.started_at, "finished_at": r.finished_at, "total": r.total,
        "skipped": r.skipped, "sensitive": r.sensitive, "errors": r.errors, "archived": archivados.get(r.id, 0),
        "undo": "hecho" if r.undone_at else "pedido" if r.undo_requested_at else None} for r in filas]}


@rutas.post("/runs/{run_id}/undo", dependencies=[Panel])
def deshacer(run_id: str, s: Sesion):
    r = s.get(Run, run_id)
    if not r:
        raise HTTPException(404, "No existe esa ejecución")
    if r.mode != "real":
        raise HTTPException(409, "Una simulación no movió nada")
    if not r.undo_requested_at:
        r.undo_requested_at = ahora()
        if ajustes().demo:  # Sin Gmail detrás, la demo lo da por hecho.
            demo.deshacer(s, r)
        s.commit()
    return {"undo": "hecho" if r.undone_at else "pedido"}


@rutas.get("/demo/emails/{ref}", dependencies=[Panel])
def correo_demo(ref: str):
    correo = demo.correo(ref) if ajustes().demo else None
    if not correo:
        raise HTTPException(404, "No existe")
    return correo


@rutas.post("/demo/reset", dependencies=[Panel])
def reiniciar(s: Sesion):
    if not ajustes().demo:
        raise HTTPException(404, "No existe")
    demo.sembrar(s)
    return {"ok": True}
