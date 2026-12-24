"""Rutas del panel. Todas, salvo el estado y el inicio de sesión, piden sesión."""
from typing import Annotated, Literal

from fastapi import APIRouter, Depends, HTTPException, Query, Request, Response
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from . import demo, metricas
from .categorias import REVISAR, categorias
from .config import ajustes
from .db import Action, Correction, Decision, Rule, Run, Thread, ahora, sesion
from .esquemas import CorrectionIn, LoginIn, RuleIn, RulePatch
from .seguridad import COOKIE, DURACION_SESION, Panel, crear_sesion, limite_login, panel, verificar_clave

rutas = APIRouter(prefix="/v1", tags=["Panel"])
Sesion = Annotated[Session, Depends(sesion)]
CORRECCIONES_PARA_REGLA = 2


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
    cuentas = set(ajustes().tamiz_accounts) | set(s.scalars(select(Run.account).distinct()))
    return {"categories": list(categorias().values()), "accounts": sorted(cuentas)}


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
    if datos.category not in categorias() or datos.category == REVISAR:
        raise HTTPException(422, "Elige una categoría válida")
    previa = d.category
    s.add(Correction(decision_id=d.id, previous=previa, correct=datos.category))
    d.reviewed_at = ahora()
    if previa != datos.category:
        d.category, d.priority = datos.category, categorias()[datos.category].prioridad
        d.thread.status = "decidido"
    s.commit()
    propuesta = _proponer_regla(s, d) if previa != datos.category else None
    return {"ok": True, "proposed_rule": propuesta.id if propuesta else None}


def _proponer_regla(s: Session, d: Decision) -> Rule | None:
    """Dos correcciones iguales del mismo dominio proponen una regla, que espera aprobación."""
    t = d.thread
    if not t.domain:
        return None
    iguales = s.scalar(select(func.count(func.distinct(Decision.thread_id))).select_from(Correction)
                       .join(Decision, Decision.id == Correction.decision_id).join(Thread)
                       .where(Thread.account == t.account, Thread.domain == t.domain,
                              Correction.correct == d.category, Correction.previous != Correction.correct))
    existe = s.scalar(select(Rule).where(Rule.account == t.account, Rule.domain == t.domain, Rule.category == d.category).limit(1))
    if iguales < CORRECCIONES_PARA_REGLA or existe:
        return None
    r = Rule(account=t.account, domain=t.domain, category=d.category, active=False, origin="propuesta")
    s.add(r)
    s.commit()
    return r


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
    if r.active and categorias()[r.category].archivar and not r.subject_contains.strip() and _otras_categorias(s, r):
        raise HTTPException(422, "Ese dominio envía correos de varias categorías: añade una palabra del asunto")


@rutas.get("/rules", dependencies=[Panel])
def reglas(s: Sesion, account: str | None = None):
    q = select(Rule).order_by(Rule.active, Rule.id.desc())
    return {"rules": [_regla(s, r) for r in s.scalars(q.where(Rule.account == account) if account else q)]}


@rutas.post("/rules", dependencies=[Panel], status_code=201)
def crear_regla(datos: RuleIn, s: Sesion):
    if datos.category not in categorias():
        raise HTTPException(422, "Categoría desconocida")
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
    if r:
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
