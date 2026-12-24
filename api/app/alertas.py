"""Avisos opcionales a un webhook, por ejemplo n8n. Nunca llevan texto del correo."""
import logging

import httpx

from .config import ajustes

log = logging.getLogger("tamiz")


def avisar(evento: str, datos: dict) -> None:
    url = ajustes().alert_webhook_url
    if not url:
        return
    try:
        httpx.post(url, json={"event": evento, **datos}, timeout=5).raise_for_status()
    except httpx.HTTPError as e:
        log.warning("alerta no entregada: %s", type(e).__name__)
