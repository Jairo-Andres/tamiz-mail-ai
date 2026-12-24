"""Cola de reintentos: una tabla en uso diario, SQS en AWS.

En ninguna se guarda texto del correo, solo qué hilo hay que volver a pedir.
Apps Script lo vuelve a enmascarar y a enviar cuando /v1/sync lo indica.
"""
import json
from datetime import timedelta

from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from .config import ajustes
from .db import Pending, Thread, ahora

MAX_SQS = 900


def espera(intentos: int) -> timedelta:
    return timedelta(minutes=min(5 * 2 ** max(intentos - 1, 0), 360))


def _enviar_sqs(p: Pending, segundos: float) -> None:
    import boto3
    boto3.client("sqs").send_message(
        QueueUrl=ajustes().sqs_url, DelaySeconds=int(max(0, min(segundos, MAX_SQS))),
        MessageBody=json.dumps({"pending_id": p.id, "attempts": p.attempts}))


def programar(s: Session, hilo: Thread, error: str) -> Pending:
    p = s.scalar(select(Pending).where(Pending.thread_id == hilo.id))
    if not p:
        p = Pending(thread_id=hilo.id, attempts=0, next_attempt_at=ahora())
        s.add(p)
    p.attempts += 1
    p.next_attempt_at = ahora() + espera(p.attempts)
    p.last_error = error[:120]
    p.ready = False
    hilo.status = "pendiente"
    s.commit()
    if ajustes().cola == "sqs":
        _enviar_sqs(p, espera(p.attempts).total_seconds())
    return p


def esta_listo(p: Pending) -> bool:
    return p.ready if ajustes().cola == "sqs" else p.next_attempt_at <= ahora()


def listos(s: Session, cuenta: str) -> list[str]:
    q = select(Thread.hash).join(Pending, Pending.thread_id == Thread.id).where(Thread.account == cuenta)
    if ajustes().cola == "sqs":
        # Si un mensaje se pierde, la fecha vencida hace una hora sirve de respaldo.
        q = q.where(or_(Pending.ready.is_(True), Pending.next_attempt_at <= ahora() - timedelta(hours=1)))
    else:
        q = q.where(Pending.next_attempt_at <= ahora())
    return list(s.scalars(q.order_by(Pending.next_attempt_at).limit(50)))


def recibir_sqs(s: Session, cuerpo: str) -> str:
    """SQS puede repetir mensajes: solo cuenta el del intento vigente."""
    m = json.loads(cuerpo)
    p = s.get(Pending, m["pending_id"])
    if not p or p.attempts != m["attempts"] or p.ready:
        return "ignorado"
    falta = (p.next_attempt_at - ahora()).total_seconds()
    if falta > 5:
        _enviar_sqs(p, falta)
        return "aplazado"
    p.ready = True
    s.commit()
    return "listo"
