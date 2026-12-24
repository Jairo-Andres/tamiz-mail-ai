"""Entradas de AWS Lambda. La lógica es la misma; cambian cómputo, cola y registros."""
import logging

from mangum import Mangum
from sqlalchemy.orm import Session

from .cola import recibir_sqs
from .db import motor
from .main import app

log = logging.getLogger("tamiz")
api = Mangum(app, lifespan="auto")


def cola(evento, _contexto):
    """Informa los mensajes fallidos uno por uno para que SQS repita solo esos."""
    fallos = []
    for m in evento.get("Records", []):
        try:
            with Session(motor()) as s:
                log.info("reintento %s", recibir_sqs(s, m["body"]))
        except Exception:
            log.exception("mensaje no procesado")
            fallos.append({"itemIdentifier": m["messageId"]})
    return {"batchItemFailures": fallos}
