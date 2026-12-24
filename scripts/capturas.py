"""Toma las capturas del README desde la demo local. Uso: python scripts/capturas.py URL CARPETA"""
import sys

from playwright.sync_api import sync_playwright

url, carpeta = sys.argv[1:3]
with sync_playwright() as p:
    n = p.chromium.launch(args=["--no-sandbox"])
    for nombre, ancho, alto, tema in [("claro", 1280, 850, "light"), ("oscuro", 1280, 850, "dark"), ("movil", 390, 800, "light")]:
        c = n.new_context(viewport={"width": ancho, "height": alto}, color_scheme=tema, locale="es-CO", timezone_id="America/Bogota")
        g = c.new_page()
        g.goto(url)
        g.get_by_role("button", name="Entrar a la demo").wait_for()
        g.screenshot(path=f"{carpeta}/entrada-{nombre}.png")
        g.get_by_role("button", name="Entrar a la demo").click()
        for v in ("resumen", "revision", "reglas", "ejecuciones", "probador"):
            g.goto(f"{url}/#{v}")
            g.wait_for_timeout(300)
            g.get_by_text("Cargando…").wait_for(state="detached")
            g.mouse.move(0, 0)
            g.wait_for_timeout(250)
            g.screenshot(path=f"{carpeta}/{v}-{nombre}.png", full_page=v in ("resumen", "probador"))
        c.close()
    n.close()
