"""Gemini por API."""
import json

import httpx

from ..config import ajustes
from . import ErrorProveedor

URL = "https://generativelanguage.googleapis.com/v1beta/models/{}:{}"


def llamar(modelo: str, accion: str, cuerpo: dict) -> dict:
    a = ajustes()
    if not a.gemini_api_key:
        raise ErrorProveedor("falta GEMINI_API_KEY")
    try:
        r = httpx.post(URL.format(modelo, accion), json=cuerpo, headers={"x-goog-api-key": a.gemini_api_key}, timeout=a.llm_timeout)
    except httpx.HTTPError as e:
        raise ErrorProveedor(f"sin conexión ({type(e).__name__})") from None
    if r.status_code != 200:
        # No se guarda el detalle: podría repetir parte del texto enviado.
        raise ErrorProveedor("cuota agotada" if r.status_code == 429 else f"HTTP {r.status_code}")
    return r.json()


def generar(sistema: str, texto: str, esquema: dict) -> dict:
    d = llamar(ajustes().gemini_model, "generateContent", {
        "systemInstruction": {"parts": [{"text": sistema}]},
        "contents": [{"role": "user", "parts": [{"text": texto}]}],
        "generationConfig": {"responseMimeType": "application/json", "responseJsonSchema": esquema},
    })
    try:
        partes = d["candidates"][0]["content"]["parts"]
        return json.loads("".join(p.get("text", "") for p in partes if not p.get("thought")))
    except (KeyError, IndexError, TypeError, ValueError):
        raise ErrorProveedor("respuesta sin JSON válido") from None
