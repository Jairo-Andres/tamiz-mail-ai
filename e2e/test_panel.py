import base64
import json

import pytest
from conftest import CLAVE
from playwright.sync_api import expect


def ir(p, nombre):
    p.get_by_role("navigation").get_by_role("link", name=nombre, exact=True).click()
    expect(p.get_by_role("heading", level=1)).to_contain_text(nombre)
    expect(p.get_by_text("Cargando…")).to_have_count(0)


def sin_desborde(p):
    assert p.evaluate("document.documentElement.scrollWidth <= innerWidth"), "la página se desborda a lo ancho"


def test_resumen(pagina):
    expect(pagina.get_by_role("heading", level=1)).to_contain_text("Ningún correo importante archivado por error")
    pagina.get_by_label("Periodo").select_option("7")
    expect(pagina.get_by_role("heading", name="Correos por categoría")).to_be_visible()
    postulaciones = pagina.locator("section").filter(has=pagina.get_by_role("heading", name="Postulaciones"))
    expect(postulaciones).to_contain_text("Con respuesta: 19 de 55")
    expect(pagina.get_by_role("row", name="Claude haiku")).to_contain_text(" s")
    pagina.get_by_label("Cuenta").select_option("trabajo")
    expect(postulaciones).to_contain_text("Con respuesta: 1 de 4")
    expect(pagina.get_by_role("heading", name="Correos por día")).to_be_visible()
    sin_desborde(pagina)


def test_corregir_un_dudoso(pagina):
    ir(pagina, "Revisión")
    filas = pagina.locator("main li")
    expect(filas.first).to_be_visible()
    antes = filas.count()
    filas.first.get_by_role("button", name="Ver correo").click()
    expect(pagina.get_by_role("dialog")).to_contain_text("Este correo es inventado")
    pagina.get_by_role("button", name="Cerrar").click()
    assert filas.first.get_by_role("button", name="Corregir").is_disabled()
    filas.first.get_by_role("combobox").select_option("estudio_becas")
    filas.first.get_by_role("button", name="Corregir").click()
    expect(pagina.get_by_role("status")).to_contain_text("Corregido a Estudio y becas")
    expect(filas).to_have_count(antes - 1)
    sin_desborde(pagina)


def test_dos_correcciones_proponen_una_regla_y_se_activa(pagina):
    # Las reglas son de cada cuenta: las dos correcciones deben ser de la misma.
    pagina.get_by_label("Cuenta").select_option("personal")
    ir(pagina, "Revisión")
    pagina.get_by_role("button", name="Archivados").click()
    tienda = pagina.locator("main li").filter(has_text="mail.instagram.com")
    for _ in range(2):
        expect(tienda.first).to_be_visible()
        n = tienda.count()
        tienda.first.get_by_role("combobox").select_option("pagos_compras")
        tienda.first.get_by_role("button", name="Corregir").click()
        expect(tienda).to_have_count(n - 1)
    ir(pagina, "Reglas")
    regla = pagina.locator("main li").filter(has_text="mail.instagram.com")
    expect(regla).to_contain_text("Propuesta por tus correcciones")
    regla.get_by_role("button", name="Activar").click()
    expect(pagina.get_by_role("status")).to_contain_text("Regla activa")
    sin_desborde(pagina)


def test_crear_regla_ambigua_pide_una_palabra(pagina):
    ir(pagina, "Reglas")
    pagina.get_by_label("Dominio del remitente").fill("linkedin.com")
    pagina.locator("form").get_by_label("Categoría").select_option("promociones_redes")
    pagina.get_by_role("button", name="Crear regla").click()
    expect(pagina.get_by_role("alert")).to_contain_text("añade una palabra del asunto")
    pagina.locator("form").get_by_label("El asunto contiene").fill("felicita")
    pagina.get_by_role("button", name="Crear regla").click()
    expect(pagina.get_by_role("status")).to_contain_text("Regla creada")


def test_deshacer_pide_confirmacion(pagina):
    ir(pagina, "Ejecuciones")
    fila = pagina.locator("main li").first
    fila.get_by_role("button", name="Deshacer").click()
    fila.get_by_role("button", name="Cancelar").click()
    fila.get_by_role("button", name="Deshacer").click()
    fila.get_by_role("button", name="Sí, deshacer").click()
    expect(fila).to_contain_text("Deshecha")
    sin_desborde(pagina)


def test_probador_no_envia_nada_a_la_red(pagina):
    pedidos = []
    pagina.on("request", lambda r: pedidos.append(r.url))
    ir(pagina, "Probador")
    r = pagina.locator("[data-prueba=resultado]")
    expect(r).to_contain_text("Se envía enmascarado a la IA")
    for dato in ("Camilo", "Laura", "310 555", "12-34", "@"):
        expect(r).not_to_contain_text(dato)
    pagina.get_by_role("button", name="Código de acceso").click()
    expect(r).to_contain_text("Se queda en Google")
    pagina.get_by_label("Asunto").fill("Invitación a entrevista")
    pagina.get_by_label("Mensaje").fill("El jueves a las 3")
    expect(r).to_contain_text("Proceso activo")
    assert pedidos == []
    sin_desborde(pagina)


@pytest.mark.parametrize("ruta", ["/v1/metrics", "/v1/review"])
def test_salir_cierra_la_sesion(pagina, servicio, ruta):
    assert pagina.request.get(servicio + ruta).status == 200
    pagina.get_by_role("button", name="Salir").click()
    expect(pagina.get_by_role("button", name="Entrar a la demo")).to_be_visible()
    assert pagina.request.get(servicio + ruta).status == 401


def test_cuentas_en_la_demo(pagina):
    ir(pagina, "Cuentas")
    expect(pagina.locator("main li")).to_have_count(2)
    expect(pagina.get_by_text("La demo no conecta correos reales")).to_be_visible()
    pagina.locator("main li").first.get_by_text("categorías activas").click()
    expect(pagina.get_by_role("row", name="Alertas de empleo")).to_contain_text("media")
    sin_desborde(pagina)


@pytest.mark.parametrize("ancho", [1280, 390])
def test_conectar_otro_correo(servicio_real, navegador, ancho):
    ctx = navegador.new_context(viewport={"width": ancho, "height": 800}, locale="es-CO")
    p = ctx.new_page()
    p.set_default_timeout(8000)
    p.goto(servicio_real)
    p.get_by_label("Contraseña").fill(CLAVE)
    p.get_by_role("button", name="Entrar").click()
    ir(p, "Cuentas")
    nombre = f"correo-{ancho}"
    p.get_by_label("Conectar otro correo").fill(nombre)
    p.get_by_role("button", name="Crear código").click()
    codigo = p.get_by_label("Código", exact=True).input_value()
    datos = json.loads(base64.b64decode(codigo.removeprefix("tamiz1.")))
    assert datos["url"] == servicio_real and datos["account"] == nombre and len(datos["secret"]) > 60
    sin_desborde(p)
    p.get_by_role("button", name="Ya lo pegué").click()
    expect(p.get_by_label("Código", exact=True)).to_have_count(0)
    fila = p.locator("main li").filter(has=p.get_by_role("heading", name=nombre))
    expect(fila).to_contain_text("Todavía no ha enviado nada")
    fila.get_by_role("button", name="Cambiar o desconectar").click()
    sin_desborde(p)
    fila.get_by_role("button", name="Solo desconectar").click()
    expect(fila).to_contain_text("Desconectada")
    p.get_by_label("Conectar otro correo").fill("personal")
    p.get_by_role("button", name="Crear código").click()
    expect(p.get_by_role("alert")).to_contain_text("Ya existe")
    ctx.close()
