import json
import os
import subprocess
import sys
import time
import urllib.request
from pathlib import Path

import pytest
from playwright.sync_api import sync_playwright

RAIZ = Path(__file__).resolve().parent.parent
PUERTO = int(os.environ.get("E2E_PUERTO", "8123"))


CLAVE = "una-clave-de-prueba"


def levantar(puerto, base, **extra):
    entorno = os.environ | {"DATABASE_URL": f"sqlite:///{base}"} | extra
    p = subprocess.Popen([sys.executable, "-m", "uvicorn", "app.main:app", "--port", str(puerto)], cwd=RAIZ / "api", env=entorno)
    url = f"http://localhost:{puerto}"
    for _ in range(60):
        try:
            urllib.request.urlopen(url + "/health", timeout=1)
            break
        except OSError:
            time.sleep(0.5)
    yield url
    p.terminate()
    p.wait(10)


@pytest.fixture(scope="session")
def servicio(tmp_path_factory):
    yield from levantar(PUERTO, tmp_path_factory.mktemp("bd") / "demo.db", DEMO="1")


@pytest.fixture(scope="session")
def servicio_real(tmp_path_factory):
    """Con contraseña y sin datos, como el servicio propio."""
    sys.path.insert(0, str(RAIZ / "api"))
    from app.seguridad import crear_hash
    yield from levantar(PUERTO + 1, tmp_path_factory.mktemp("bd") / "real.db", DEMO="0", PANEL_PASSWORD_HASH=crear_hash(CLAVE), SESSION_SECRET="s" * 40,
                        TAMIZ_ACCOUNTS=json.dumps({"personal": {"secret": "x" * 40, "providers": ["claude"]}}))


@pytest.fixture(scope="session")
def navegador():
    with sync_playwright() as p:
        n = p.chromium.launch(args=["--no-sandbox"])
        yield n
        n.close()


@pytest.fixture(params=[(1280, 850), (390, 800)], ids=["escritorio", "movil"])
def pagina(servicio, navegador, request):
    ctx = navegador.new_context(viewport={"width": request.param[0], "height": request.param[1]}, locale="es-CO", timezone_id="America/Bogota")
    p = ctx.new_page()
    p.set_default_timeout(8000)
    errores = []
    p.on("pageerror", lambda e: errores.append(str(e)))
    p.on("console", lambda m: errores.append(m.text) if m.type == "error" and "status of 422" not in m.text else None)
    p.goto(servicio)
    p.get_by_role("button", name="Entrar a la demo").click()
    p.get_by_role("heading", name="Qué capa decidió cada correo").wait_for()
    # Al reiniciar se vuelven a pedir las métricas: antes de eso no se toca nada.
    with p.expect_response("**/v1/metrics**"):
        p.get_by_role("button", name="Reiniciar demo").click()
    p.get_by_role("heading", name="Qué capa decidió cada correo").wait_for()
    yield p
    ctx.close()
    assert errores == []
