from conftest import corrida, item


def _con_archivados(api, n=2, dominio="boletin.example"):
    run = corrida()
    r = api.clasificar([item(i, dominio=dominio) for i in range(1, n + 1)], run=run["id"])
    api.firmado("POST", "/v1/actions", {"run": run | {"finished_at": run["started_at"], "total": n}, "decisions": [],
                                        "actions": [{"thread_hash": x["thread_hash"], "type": "archive", "applied": True} for x in r]})
    return run, r


def test_corregir_llega_a_apps_script_y_propone_regla(api, ia):
    _, r = _con_archivados(api)
    c = api.entrar()
    assert c.post("/v1/corrections", json={"decision_id": r[0]["decision_id"], "category": "estudio_becas"}).json()["proposed_rule"] is None
    regla = c.post("/v1/corrections", json={"decision_id": r[1]["decision_id"], "category": "estudio_becas"}).json()["proposed_rule"]
    assert regla
    s = api.firmado("GET", "/v1/sync").json()
    assert [x["category"] for x in s["corrections"]] == ["estudio_becas"] * 2
    assert s["rules"] == [], "una propuesta no actúa hasta aprobarla"
    c.patch(f"/v1/rules/{regla}", json={"active": True})
    assert api.firmado("GET", "/v1/sync").json()["rules"][0]["domain"] == "boletin.example"
    assert api.firmado("GET", "/v1/sync", cuenta="otra").json()["rules"] == []
    api.firmado("POST", "/v1/sync/ack", {"undone_runs": [], "corrections": [x["id"] for x in s["corrections"]]}, cuenta="otra")
    assert len(api.firmado("GET", "/v1/sync").json()["corrections"]) == 2, "otra cuenta no puede confirmar"
    api.firmado("POST", "/v1/sync/ack", {"undone_runs": [], "corrections": [x["id"] for x in s["corrections"]]})
    assert api.firmado("GET", "/v1/sync").json()["corrections"] == []
    m = c.get("/v1/metrics").json()
    assert m["important_archived"] == 2
    assert m["precision"]["promociones_redes"] == {"reviewed": 2, "correct": 0}


def test_confirmar_cuenta_como_acierto_y_no_mueve_nada(api, ia):
    _, r = _con_archivados(api, 1)
    c = api.entrar()
    c.post("/v1/corrections", json={"decision_id": r[0]["decision_id"], "category": "promociones_redes"})
    assert api.firmado("GET", "/v1/sync").json()["corrections"] == []
    assert c.get("/v1/metrics").json()["precision"]["promociones_redes"] == {"reviewed": 1, "correct": 1}


def test_un_dominio_con_varias_categorias_exige_palabra_del_asunto(api, ia):
    ia.responder = lambda i: "pagos_compras" if i["id"] == 1 else "promociones_redes"
    _con_archivados(api)
    c = api.entrar()
    regla = {"account": "personal", "domain": "boletin.example", "category": "promociones_redes"}
    assert c.post("/v1/rules", json=regla).status_code == 422
    assert c.post("/v1/rules", json=regla | {"subject_contains": "oferta"}).status_code == 201
    assert c.post("/v1/rules", json=regla | {"domain": "", "subject_contains": " "}).status_code == 422
    assert c.post("/v1/rules", json=regla | {"category": "nada", "subject_contains": "x"}).status_code == 422


def test_deshacer_pasa_por_apps_script(api, ia):
    run, _ = _con_archivados(api)
    c = api.entrar()
    assert c.post(f"/v1/runs/{run['id']}/undo").json() == {"undo": "pedido"}
    assert api.firmado("GET", "/v1/sync").json()["undo_runs"] == [run["id"]]
    assert api.firmado("GET", "/v1/sync", cuenta="otra").json()["undo_runs"] == []
    api.firmado("POST", "/v1/sync/ack", {"undone_runs": [run["id"]], "corrections": []})
    assert c.get("/v1/runs").json()["runs"][0]["undo"] == "hecho"


def test_una_simulacion_no_se_deshace(api, ia):
    run = corrida(modo="simulacion")
    api.clasificar([item()], modo="simulacion", run=run["id"])
    assert api.entrar().post(f"/v1/runs/{run['id']}/undo").status_code == 409


def test_revision_y_validaciones(api, ia):
    ia.responder = lambda i: "no_se"
    r = api.clasificar([item()])
    c = api.entrar()
    assert [x["decision_id"] for x in c.get("/v1/review").json()["items"]] == [r[0]["decision_id"]]
    assert c.get("/v1/review?account=otra").json()["items"] == []
    assert c.post("/v1/corrections", json={"decision_id": 999, "category": "salud"}).status_code == 404
    assert c.post("/v1/corrections", json={"decision_id": r[0]["decision_id"], "category": "por_revisar"}).status_code == 422
    c.post("/v1/corrections", json={"decision_id": r[0]["decision_id"], "category": "salud"})
    assert c.get("/v1/review").json()["items"] == []


def test_demo_solo_usa_datos_inventados(entorno):
    api = entorno(demo="1", panel_password_hash="", tamiz_accounts="{}")
    c = api.c
    c.post("/v1/login", json={})
    m = c.get("/v1/metrics").json()
    assert m["total"] > 150 and m["important_archived"] == 0
    dudosos = c.get("/v1/review").json()["items"]
    assert dudosos and c.get(f"/v1/demo/emails/{dudosos[0]['gmail_ref']}").json()["subject"]
    run = next(r for r in c.get("/v1/runs").json()["runs"] if r["mode"] == "real")
    assert c.post(f"/v1/runs/{run['id']}/undo").json() == {"undo": "hecho"}
    c.post("/v1/demo/reset")
    assert all(r["undo"] is None for r in c.get("/v1/runs").json()["runs"])


def test_fuera_de_la_demo_no_hay_rutas_de_demo(api):
    c = api.entrar()
    assert c.post("/v1/demo/reset").status_code == 404
    assert c.get("/v1/demo/emails/demo-1").status_code == 404


def test_otras_categorias_por_configuracion(entorno, ia):
    from app.config import RAIZ
    api = entorno(tamiz_categorias=str(RAIZ / "config" / "categorias.soporte.json"))
    ia.responder = lambda i: "facturacion"
    assert api.clasificar([item()])[0]["category"] == "facturacion"


def _informar(api, run, decisiones=(), acciones=()):
    r = api.firmado("POST", "/v1/actions", {"run": run | {"finished_at": run["started_at"], "total": 1}, "decisions": list(decisiones), "actions": list(acciones)})
    assert r.status_code == 200, r.text


def _por_regla(n, categoria):
    i = item(n)
    return {k: i[k] for k in ("thread_hash", "last_message_at", "domain")} | {"category": categoria, "source": "regla", "reason": "Regla nueva"}


def test_si_cambia_una_regla_el_panel_muestra_la_ultima_decision(api, ia):
    ia.responder = lambda i: "no_se"
    api.clasificar([item()], modo="real")
    c = api.entrar()
    assert len(c.get("/v1/review").json()["items"]) == 1
    _informar(api, corrida(), [_por_regla(1, "pagos_compras")])
    assert c.get("/v1/review").json()["items"] == []
    m = c.get("/v1/metrics").json()
    assert (m["by_category"], m["by_source"]) == ({"pagos_compras": 1}, {"regla": 1})
    _informar(api, corrida(modo="simulacion"), [_por_regla(1, "alertas_empleo")])
    assert c.get("/v1/metrics").json()["by_category"] == {"pagos_compras": 1}, "simular no cambia lo que ya se aplicó"


def test_una_regla_no_pisa_lo_corregido_a_mano(api, ia):
    r = api.clasificar([item()])
    c = api.entrar()
    c.post("/v1/corrections", json={"decision_id": r[0]["decision_id"], "category": "estudio_becas"})
    _informar(api, corrida(), [_por_regla(1, "pagos_compras")])
    assert c.get("/v1/metrics").json()["by_category"] == {"estudio_becas": 1}


def test_las_metricas_solo_cuentan_lo_real(api, ia):
    api.clasificar([item(1), item(2)], modo="simulacion")
    c = api.entrar()
    assert c.get("/v1/metrics").json()["total"] == 0
    assert api.clasificar([item(1)])[0]["cached"], "no se paga dos veces la IA"
    assert c.get("/v1/metrics").json()["total"] == 1


def test_cada_ejecucion_sustituye_a_las_simulaciones_anteriores(api, ia):
    ia.responder = lambda i: "no_se"
    api.clasificar([item(1), item(2), item(3)], modo="simulacion")
    api.clasificar([item(9)], modo="simulacion", cuenta="otra")
    c = api.entrar()
    revisada = next(x for x in c.get("/v1/review?account=personal").json()["items"])
    c.post("/v1/corrections", json={"decision_id": revisada["decision_id"], "category": "estudio_becas"})
    quedan = [n for n in (1, 2, 3) if f"abc{n}" != revisada["gmail_ref"]]
    run = corrida(modo="simulacion")
    api.clasificar([item(quedan[0])], modo="simulacion", run=run["id"])
    _informar(api, run)
    assert [x["gmail_ref"] for x in c.get("/v1/review?account=personal").json()["items"]] == [f"abc{quedan[0]}"]
    assert len(c.get("/v1/review?account=otra").json()["items"]) == 1, "no toca otra cuenta"
    assert len(api.firmado("GET", "/v1/sync").json()["corrections"]) == 1, "lo corregido se conserva"


def test_el_panel_entrega_la_imagen_para_compartir(entorno, tmp_path):
    (tmp_path / "assets").mkdir()
    (tmp_path / "index.html").write_text("<p>panel</p>")
    (tmp_path / "compartir.jpg").write_bytes(b"imagen")
    c = entorno(panel_dist=str(tmp_path)).c
    r = c.get("/compartir.jpg")
    assert r.headers["content-type"] == "image/jpeg" and r.content == b"imagen"
    assert c.get("/cualquier-ruta").text == "<p>panel</p>"
