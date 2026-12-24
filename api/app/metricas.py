"""Métricas del panel."""
from datetime import timedelta

from sqlalchemy import case, func, select
from sqlalchemy.orm import Session

from .categorias import REVISAR, categorias
from .db import Action, Correction, Decision, Run, Thread, ahora


def calcular(s: Session, cuenta: str | None, dias: int) -> dict:
    desde = ahora() - timedelta(days=dias)
    filtro = [Decision.created_at >= desde] + ([Thread.account == cuenta] if cuenta else [])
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

    dia = func.date(Decision.created_at)
    por_dia = s.execute(select(dia, func.count(), func.sum(case((Decision.source == "llm", 1), else_=0)))
                        .select_from(Decision).join(Thread).where(*filtro).group_by(dia).order_by(dia)).all()

    # Vale la última revisión de cada decisión frente a lo que decidió el sistema.
    primera = select(func.min(Correction.id).label("a"), func.max(Correction.id).label("b"), Correction.decision_id).group_by(Correction.decision_id).subquery()
    c1, c2 = Correction.__table__.alias("c1"), Correction.__table__.alias("c2")
    revisadas = s.execute(
        select(c1.c.previous, c2.c.correct, Decision.id).select_from(primera)
        .join(c1, c1.c.id == primera.c.a).join(c2, c2.c.id == primera.c.b)
        .join(Decision, Decision.id == primera.c.decision_id).join(Thread).where(*filtro)).all()
    archivadas = set(s.scalars(select(Action.decision_id).where(Action.type == "archive", Action.applied.is_(True))))
    cats = categorias()
    precision, importantes = {}, 0
    for previa, correcta, dec in revisadas:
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
        "total": vistos, "sensitive": sensibles, "errors": errores, "runs": ejecuciones,
        "by_category": categoria, "by_source": origen, "by_sentiment": sentimiento,
        "by_day": [{"day": str(d), "total": n, "llm": int(x or 0)} for d, n, x in por_dia],
        "precision": precision, "reviewed": len(revisadas), "important_archived": importantes,
        "rules_share": (origen.get("regla", 0) + sensibles) / vistos if vistos else 0,
        "review_share": a_revision / vistos if vistos else 0,
        # Estimado: correos que no necesitaron una llamada al LLM.
        "llm_avoided_estimate": 1 - origen.get("llm", 0) / vistos if vistos else 0,
    }
