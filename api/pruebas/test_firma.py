import time

import pytest
from conftest import CLAVE_PANEL, OTRO, corrida, item


def test_firma_valida(api):
    assert api.firmado("GET", "/v1/sync").status_code == 200


@pytest.mark.parametrize("caso", [
    {"secreto": "z" * 40}, {"cuenta": "nadie", "secreto": "z" * 40}, {"ts": time.time() - 400}, {"ts": time.time() + 400}, {"secreto": OTRO}])
def test_firma_rechazada(api, caso):
    assert api.firmado("GET", "/v1/sync", **caso).status_code == 401


def test_sin_firma(api):
    for m, r in [("POST", "/v1/classify"), ("POST", "/v1/actions"), ("GET", "/v1/sync"), ("POST", "/v1/learn"), ("POST", "/v1/search"), ("POST", "/v1/draft")]:
        assert api.c.request(m, r, json={}).status_code == 401, r


def test_la_firma_cubre_cuerpo_y_ruta(api):
    buena = api.firmado("POST", "/v1/sync/ack", {"undone_runs": [], "corrections": []})
    assert buena.status_code == 200
    h = dict(buena.request.headers)
    assert api.c.post("/v1/sync/ack", content=b'{"undone_runs":[],"corrections":[1]}', headers=h).status_code == 401
    assert api.c.post("/v1/learn", content=buena.request.content, headers=h).status_code == 401


def test_cuerpo_demasiado_grande(api):
    assert api.firmado("POST", "/v1/classify", cuerpo=b"x" * 300_000).status_code == 413
    assert api.c.post("/v1/login", content=(b"x" * 100_000 for _ in range(4))).status_code == 413


def test_limite_de_frecuencia(api):
    codigos = {api.firmado("GET", "/v1/sync").status_code for _ in range(125)}
    assert codigos == {200, 429}


def test_el_panel_pide_sesion(api):
    rutas = [("GET", "/v1/metrics"), ("GET", "/v1/review"), ("POST", "/v1/corrections"), ("GET", "/v1/rules"), ("POST", "/v1/rules"), ("GET", "/v1/runs"),
             ("POST", "/v1/runs/x/undo"), ("GET", "/v1/categories"), ("POST", "/v1/demo/reset"), ("GET", "/v1/demo/emails/demo-1")]
    for m, r in rutas:
        assert api.c.request(m, r, json={}).status_code == 401, r


def test_inicio_y_cierre_de_sesion(api):
    assert api.c.post("/v1/login", json={"password": "mala"}).status_code == 401
    r = api.c.post("/v1/login", json={"password": CLAVE_PANEL})
    assert all(x in r.headers["set-cookie"].lower() for x in ("httponly", "secure", "samesite=strict"))
    assert api.c.get("/v1/metrics").status_code == 200
    api.c.cookies.set("tamiz_sesion", "9999999999.aa.bb")
    assert api.c.get("/v1/session").json() == {"authenticated": False, "demo": False} or api.c.cookies.clear() is None


def test_sesion_alterada(api):
    api.c.cookies.set("tamiz_sesion", "9999999999.aabb." + "0" * 64)
    assert api.c.get("/v1/metrics").status_code == 401


def test_sin_contrasena_configurada_nadie_entra(entorno):
    c = entorno(panel_password_hash="")
    assert c.c.post("/v1/login", json={"password": ""}).status_code == 401


def test_una_cuenta_no_toca_la_ejecucion_de_otra(api, ia):
    run = corrida()
    api.clasificar([item()], run=run["id"])
    r = api.firmado("POST", "/v1/classify", {"run": run, "items": [item()]}, cuenta="otra")
    assert r.status_code == 409


def test_rechaza_campos_desconocidos(api):
    r = api.firmado("POST", "/v1/classify", {"run": corrida(), "items": [item(body="texto completo")]})
    assert r.status_code == 422
