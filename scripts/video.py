"""Graba el video de la demo con subtítulos. Uso: python scripts/video.py URL SALIDA.mp4"""
import subprocess
import sys
import tempfile
from pathlib import Path

from playwright.sync_api import sync_playwright

url, salida = sys.argv[1:3]
SUBTITULO = """t => { let d = document.getElementById('sub'); if (!d) { d = document.createElement('div'); d.id = 'sub';
d.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);width:max-content;max-width:1000px;background:#0c1722;color:#fff;font:600 23px/1.35 "Instrument Sans Variable",sans-serif;padding:13px 22px;border-radius:8px;z-index:99;text-align:center;pointer-events:none';
document.body.append(d); } d.textContent = t; }"""

with tempfile.TemporaryDirectory() as tmp, sync_playwright() as p:
    n = p.chromium.launch(args=["--no-sandbox"])
    c = n.new_context(viewport={"width": 1280, "height": 720}, locale="es-CO", timezone_id="America/Bogota",
                      record_video_dir=tmp, record_video_size={"width": 1280, "height": 720})
    g = c.new_page()

    def di(texto, segundos):
        g.evaluate(SUBTITULO, texto)
        g.wait_for_timeout(segundos * 1000)

    def ir(nombre):
        g.get_by_role("navigation").get_by_role("link", name=nombre, exact=True).click()
        g.wait_for_timeout(500)

    g.goto(url)
    g.get_by_role("button", name="Entrar a la demo").wait_for()
    di("Tamiz Mail AI ordena Gmail sin exponer los correos sensibles", 5)
    di("Esta demo usa solo correos y cifras inventados", 4)
    g.get_by_role("button", name="Entrar a la demo").click()
    g.get_by_role("heading", name="Qué capa decidió cada correo").wait_for()
    di("Tres de cada cuatro correos se resuelven sin llamar a la IA", 6)
    di("Los sensibles nunca salen de Google. Las reglas resuelven lo evidente", 6)
    g.mouse.wheel(0, 480)
    di("El panel mide la precisión solo con correos revisados por una persona", 6)
    ir("Probador")
    di("El probador muestra qué saldría de Google", 5)
    di("Nombre, teléfono, correo y dirección quedan ocultos antes de llegar a la IA", 7)
    g.get_by_role("button", name="Código de acceso").click()
    di("Un código de acceso se detecta en Google: la IA no recibe nada", 6)
    ir("Revisión")
    di("Si el sistema duda, el correo se queda en la bandeja", 5)
    f = g.locator("main li").first
    f.get_by_role("button", name="Ver correo").click()
    g.wait_for_timeout(3000)
    g.get_by_role("button", name="Cerrar").click()
    f.get_by_role("combobox").select_option("promociones_redes")
    di("Una persona decide y el sistema guarda la corrección", 3)
    f.get_by_role("button", name="Corregir").click()
    g.wait_for_timeout(3000)
    ir("Reglas")
    di("Con dos correcciones iguales, propone una regla. Solo se activa si la apruebas", 5)
    g.get_by_role("button", name="Activar").first.click()
    g.wait_for_timeout(3000)
    ir("Ejecuciones")
    di("Cada ejecución se puede deshacer completa", 4)
    f = g.locator("main li").first
    f.get_by_role("button", name="Deshacer").click()
    g.wait_for_timeout(1500)
    f.get_by_role("button", name="Sí, deshacer").click()
    di("Nunca borra correos", 4)
    ir("Resumen")
    di("Apps Script, FastAPI, PostgreSQL, React, Gemini y Claude. Código abierto en GitHub", 6)
    video = g.video.path()
    c.close()
    n.close()
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(Path(video)), "-c:v", "libx264", "-crf", "27", "-preset", "veryfast",
                    "-pix_fmt", "yuv420p", "-movflags", "+faststart", salida], check=True)
