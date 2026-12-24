import itertools
import json
import os
import time
import uuid
from datetime import UTC, datetime

import pytest
from app import categorias, config, db, demo, llm, main, seguridad
from fastapi.testclient import TestClient
from sqlalchemy import text

SECRETO, OTRO = "s" * 40, "o" * 40
CLAVE_PANEL = "una-clave-de-prueba"
HASH_PANEL = seguridad.crear_hash(CLAVE_PANEL)


def limpiar_caches():
    config.ajustes.cache_clear()
    categorias.categorias.cache_clear()
    db.motor.cache_clear()
    demo._correos.cache_clear()
    seguridad.limite_cuenta.usos.clear()
    seguridad.limite_login.usos.clear()
    seguridad.repetidas.vistas.clear()


@pytest.fixture
def entorno(monkeypatch, tmp_path):
    """Devuelve una función que arma el servicio con la configuración pedida."""
    abiertos = []

    def armar(**extra):
        for k in ("CLAUDE_CODE_OAUTH_TOKEN", "ANTHROPIC_API_KEY", "GEMINI_API_KEY"):
            monkeypatch.delenv(k, raising=False)
        valores = {
            "DATABASE_URL": os.environ.get("PRUEBAS_DATABASE_URL") or f"sqlite:///{tmp_path}/t.db",
            "TAMIZ_ACCOUNTS": json.dumps({"personal": {"secret": SECRETO, "providers": ["gemini"]}, "otra": {"secret": OTRO, "providers": ["gemini"]}}),
            "PANEL_PASSWORD_HASH": HASH_PANEL, "SESSION_SECRET": "x" * 40, "PANEL_DIST": str(tmp_path / "nada"),
        } | {k.upper(): v for k, v in extra.items()}
        for k, v in valores.items():
            monkeypatch.setenv(k, v)
        limpiar_caches()
        if not valores["DATABASE_URL"].startswith("sqlite"):
            db.preparar()
            with db.motor().begin() as con:
                con.execute(text("truncate " + ", ".join(t.name for t in db.Base.metadata.sorted_tables) + " restart identity cascade"))
        c = TestClient(main.crear_app(), base_url="https://prueba")
        c.__enter__()
        abiertos.append((c, db.motor()))
        return Cliente(c)
    yield armar
    for c, m in abiertos:
        c.__exit__(None, None, None)
        m.dispose()
    limpiar_caches()


@pytest.fixture
def api(entorno):
    return entorno()


class Cliente:
    def __init__(self, c):
        self.c = c
        self.turno, self.inicio = itertools.count(), time.time()

    def firmado(self, metodo, ruta, datos=None, cuenta="personal", secreto=None, ts=None, cuerpo=None):
        crudo = cuerpo if cuerpo is not None else (json.dumps(datos).encode() if datos is not None else b"")
        # Cada petición lleva su propia hora, como en Apps Script: dos iguales se rechazan.
        ts = str(int(ts or self.inicio - next(self.turno) % 200))
        secreto = secreto or {"personal": SECRETO, "otra": OTRO}[cuenta]
        return self.c.request(metodo, ruta, content=crudo, headers={
            "content-type": "application/json", "x-tamiz-account": cuenta, "x-tamiz-timestamp": ts,
            "x-tamiz-signature": seguridad.firmar(secreto, ts, metodo, ruta, crudo)})

    def clasificar(self, items, modo="real", run=None, **k):
        r = self.firmado("POST", "/v1/classify", {"run": corrida(run, modo), "items": items}, **k)
        assert r.status_code == 200, r.text
        return r.json()["results"]

    def entrar(self):
        assert self.c.post("/v1/login", json={"password": CLAVE_PANEL}).status_code == 200
        return self.c


def corrida(run=None, modo="real"):
    return {"id": run or str(uuid.uuid4()), "mode": modo, "started_at": datetime.now(UTC).isoformat()}


def item(n=1, asunto="Novedades", fragmento="Hay cosas nuevas", dominio="x.example", fecha="2026-12-01T10:00:00+00:00", **k):
    return {"thread_hash": f"{n:040x}", "last_message_at": fecha, "domain": dominio, "subject": asunto, "snippet": fragmento, "gmail_ref": f"abc{n}", **k}


class Falso:
    """Proveedor de prueba: guarda lo que recibe y responde lo que se le pida."""

    def __init__(self):
        self.recibido, self.falla, self.responder = [], None, lambda i: "promociones_redes"
        self.crudo = None

    def __call__(self, sistema, texto, esquema):
        self.recibido.append(texto)
        if self.falla:
            raise llm.ErrorProveedor(self.falla)
        if self.crudo is not None:
            return self.crudo
        if "draft" in esquema["properties"]:
            return {"draft": "Hola, [PERSONA_1]."}
        return {"results": [{"id": i["id"], "category": self.responder(i), "priority": "baja", "reason": "Parece publicidad", "sentiment": "neutral"}
                            for i in json.loads(texto)]}


@pytest.fixture
def ia(monkeypatch):
    f = Falso()
    monkeypatch.setattr(llm, "crear", lambda nombre: f)
    return f
