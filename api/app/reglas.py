"""Reglas que el sistema propone. Ninguna se aplica hasta que la persona la activa."""
from datetime import timedelta

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .categorias import REVISAR, activas, de_cuenta
from .db import Correction, Decision, Rule, Run, Thread, ahora

CORRECCIONES_PARA_REGLA = 2
DECISIONES_PARA_REGLA = 5
# De estos dominios escribe cualquiera: el dominio no dice nada del correo.
CORREO_PERSONAL = {"gmail.com", "googlemail.com", "hotmail.com", "outlook.com", "outlook.es", "live.com", "yahoo.com", "yahoo.es", "icloud.com", "proton.me", "protonmail.com"}


def proponer_por_correccion(s: Session, d: Decision) -> Rule | None:
    """Dos correcciones iguales del mismo dominio proponen una regla."""
    t = d.thread
    if not t.domain or t.domain in CORREO_PERSONAL:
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


def proponer_por_ia(s: Session, cuenta: str) -> None:
    """Si la IA siempre decide lo mismo de un dominio, una regla ahorra esas llamadas."""
    filas = s.execute(select(Thread.domain, Decision.category, Decision.source, func.count(func.distinct(Decision.thread_id)))
                      .select_from(Decision).join(Thread).join(Run, Run.id == Decision.run_id)
                      .where(Thread.account == cuenta, Thread.domain != "", Run.mode == "real", Decision.created_at >= ahora() - timedelta(days=90))
                      .group_by(Thread.domain, Decision.category, Decision.source)).all()
    por_dominio: dict[str, dict[str, int]] = {}
    ia: dict[str, int] = {}
    for dominio, categoria, fuente, n in filas:
        x = por_dominio.setdefault(dominio, {})
        x[categoria] = x.get(categoria, 0) + n
        ia[dominio] = ia.get(dominio, 0) + (n if fuente == "llm" else 0)
    con_regla = set(s.scalars(select(Rule.domain).where(Rule.account == cuenta)))
    en_uso = activas(de_cuenta(s, cuenta))
    for dominio, categorias in por_dominio.items():
        unica = next(iter(categorias))
        if (len(categorias) == 1 and ia[dominio] >= DECISIONES_PARA_REGLA and unica != REVISAR and unica in en_uso
                and dominio not in con_regla and dominio not in CORREO_PERSONAL):
            s.add(Rule(account=cuenta, domain=dominio, category=unica, active=False, origin="ia"))
