"""Métricas del panel."""
from datetime import timedelta
from math import ceil
from zoneinfo import ZoneInfo

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .categorias import REVISAR, de_cuenta
from .config import ajustes
from .db import Action, Correction, Decision, Funnel, LlmCall, Run, Thread, ahora


def _llm(s: Session, cuenta: str | None, desde) -> dict:
    """Uso y salud de la IA. La mediana y el percentil 95 cuentan solo lo que respondió bien."""
    q = select(LlmCall).where(LlmCall.created_at >= desde).order_by(LlmCall.created_at)
    filas = list(s.scalars(q.where(LlmCall.account == cuenta) if cuenta else q))

    def resumen(xs: list[LlmCall]) -> dict:
        ms = sorted(x.ms for x in xs if x.ok)
        return {"calls": len(xs), "failed": sum(not x.ok for x in xs), "items": sum(x.items for x in xs if x.ok),
                "median_ms": ms[(len(ms) - 1) // 2] if ms else None, "p95_ms": ms[ceil(len(ms) * 0.95) - 1] if ms else None}
    grupos: dict[tuple[str, str], list[LlmCall]] = {}
    for x in filas:
        grupos.setdefault((x.provider, x.model), []).append(x)
    fallo = next((x for x in reversed(filas) if not x.ok), None)
    return {**resumen(filas), "models": [{"provider": p, "model": m, **resumen(xs)} for (p, m), xs in sorted(grupos.items())],
            "last_error": fallo and {"error": fallo.error, "provider": fallo.provider, "at": fallo.created_at}}


def _embudo(s: Session, cuenta: str | None) -> dict:
    q = select(Funnel.status, func.sum(Funnel.total)).group_by(Funnel.status)
    return {k: int(n) for k, n in s.execute(q.where(Funnel.account == cuenta) if cuenta else q)}


def calcular(s: Session, cuenta: str | None, dias: int) -> dict:
    desde = ahora() - timedelta(days=dias)
    # Una simulación no mueve nada: contarla mezclaría pruebas con resultados.
    reales = select(Run.id).where(Run.mode == "real")
    filtro = [Decision.created_at >= desde, Decision.run_id.in_(reales)] + ([Thread.account == cuenta] if cuenta else [])
    filtro_run = [Run.started_at >= desde] + ([Run.account == cuenta] if cuenta else [])

    def contar(columna):
        q = select(columna, func.count()).select_from(Decision).join(Thread).where(*filtro).group_by(columna)
        return {k: n for k, n in s.execute(q)}

    categoria, origen = contar(Decision.category), contar(Decision.source)
    sentimiento = contar(Decision.sentiment)
    sentimiento.pop(None, None)
    total = sum(categoria.values())
    sensibles, errores, ejecuciones = s.execute(
        select(func.coalesce(func.sum(Run.sensitive), 0), func.coalesce(func.sum(Run.errors), 0), func.count())
        .where(*filtro_run, Run.mode == "real")).one()

    # Los días se cuentan en la hora local, no en UTC: a las 7 p. m. en Bogotá ya es otro día en UTC.
    zona, por_dia = ZoneInfo(ajustes().zona), {}
    for creada, fuente in s.execute(select(Decision.created_at, Decision.source).select_from(Decision).join(Thread).where(*filtro)):
        d = por_dia.setdefault(creada.astimezone(zona).date().isoformat(), {"total": 0, "llm": 0})
        d["total"] += 1
        d["llm"] += fuente == "llm"

    # Vale la última revisión de cada decisión frente a lo que decidió el sistema.
    primera = select(func.min(Correction.id).label("a"), func.max(Correction.id).label("b"), Correction.decision_id).group_by(Correction.decision_id).subquery()
    c1, c2 = Correction.__table__.alias("c1"), Correction.__table__.alias("c2")
    revisadas = s.execute(
        select(c1.c.previous, c2.c.correct, Decision.id, Thread.account).select_from(primera)
        .join(c1, c1.c.id == primera.c.a).join(c2, c2.c.id == primera.c.b)
        .join(Decision, Decision.id == primera.c.decision_id).join(Thread).where(*filtro)).all()
    archivadas = set(s.scalars(select(Action.decision_id).where(Action.type == "archive", Action.applied.is_(True))))
    precision, importantes = {}, 0
    for previa, correcta, dec, de in revisadas:
        cats = de_cuenta(s, de)
        if previa != REVISAR:
            p = precision.setdefault(previa, {"reviewed": 0, "correct": 0})
            p["reviewed"] += 1
            p["correct"] += previa == correcta
        if dec in archivadas and previa != correcta and correcta in cats and not cats[correcta].archivar and correcta != REVISAR:
            importantes += 1
    a_revision = s.scalar(select(func.count(func.distinct(Decision.id))).select_from(Decision).join(Thread)
                          .outerjoin(Correction, Correction.decision_id == Decision.id)
                          .where(*filtro, (Decision.category == REVISAR) | (Correction.previous == REVISAR)))
    vistos = total + sensibles
    return {
        "llm": _llm(s, cuenta, desde), "funnel": _embudo(s, cuenta),
        "total": vistos, "sensitive": sensibles, "errors": errores, "runs": ejecuciones,
        "by_category": categoria, "by_source": origen, "by_sentiment": sentimiento,
        "by_day": [{"day": d, **v} for d, v in sorted(por_dia.items())],
        "precision": precision, "reviewed": len(revisadas), "important_archived": importantes,
        "rules_share": (origen.get("regla", 0) + sensibles) / vistos if vistos else 0,
        "review_share": a_revision / vistos if vistos else 0,
        # Estimado: correos que no necesitaron una llamada al LLM.
        "llm_avoided_estimate": 1 - origen.get("llm", 0) / vistos if vistos else 0,
    }
