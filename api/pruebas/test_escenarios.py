"""Escenarios en Gherkin. Corren el Apps Script real en Node y validan sus peticiones contra la API real."""
import json
import shutil
import subprocess
from pathlib import Path

import pytest
from pytest_bdd import given, parsers, scenarios, then, when

pytestmark = pytest.mark.skipif(not shutil.which("node"), reason="requiere Node")
scenarios("escenarios/clasificacion.feature")


@pytest.fixture
def ctx():
    return {"categoria": "promociones_redes"}


@given(parsers.parse('un correo con asunto "{asunto}"'))
def correo(ctx, asunto):
    ctx["correo"] = {"id": 1, "de": "Aviso <aviso@x.example>", "asunto": asunto, "cuerpo": "Mensaje de prueba."}


@given(parsers.parse('un correo de "{de}" con asunto "{asunto}"'))
def correo_de(ctx, de, asunto):
    ctx["correo"] = {"id": 1, "de": de, "asunto": asunto, "cuerpo": "Mensaje de prueba."}


@given(parsers.parse('la IA responde "{categoria}"'))
def respuesta(ctx, categoria):
    ctx["categoria"] = categoria


@when("se procesa un lote")
def procesar(ctx, api, ia):
    r = subprocess.run(["node", Path(__file__).with_name("puente.js"), json.dumps({"correo": ctx["correo"], "categoria": ctx["categoria"]})],
                       capture_output=True, text=True, timeout=30, check=True)
    ctx.update(json.loads(r.stdout))
    # Las mismas peticiones, con su firma original, deben ser válidas para la API de verdad.
    for p in ctx["pedidos"]:
        x = api.c.request(p["metodo"], p["ruta"], content=p["cuerpo"].encode(), headers=p["cabeceras"] | {"content-type": "application/json"})
        assert x.status_code == 200, (p["ruta"], x.text)


@then(parsers.parse('se etiqueta como "{nombre}"'))
def etiqueta(ctx, nombre):
    assert ctx["etiquetas"] == [f"Tamiz/{nombre}"]


@then("no se envía a la API")
def no_enviado(ctx):
    assert not any(p["ruta"] == "/v1/classify" for p in ctx["pedidos"])


@then("se queda en la bandeja")
def en_bandeja(ctx):
    assert ctx["bandeja"]


@then(parsers.parse('la API recibe el asunto "{asunto}"'))
def recibe(ctx, asunto):
    p = next(p for p in ctx["pedidos"] if p["ruta"] == "/v1/classify")
    assert json.loads(p["cuerpo"])["items"][0]["subject"] == asunto
