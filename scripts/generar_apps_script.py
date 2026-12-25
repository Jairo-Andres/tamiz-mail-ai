"""Genera Categorias.js desde config/ y un solo archivo para pegar desde la tablet.

Con --revisar falla si los archivos generados no están al día (lo usa CI).
"""
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).parent.parent
AS = RAIZ / "apps-script"
ORDEN = ["Categorias", "Reglas", "Enmascarado", "Hoja", "Opciones", "Formato", "Gmail", "Api", "Postulaciones", "Principal", "Resumen", "Analisis",
         "Extensiones", "Menu"]

categorias = json.loads((RAIZ / "config" / "categorias.json").read_text("utf-8"))["categorias"]
perfiles = json.loads((RAIZ / "config" / "perfiles.json").read_text("utf-8"))


def js(x) -> str:
    return json.dumps(x, ensure_ascii=False, indent=2)


texto = ("/** Archivo generado desde config/. No lo edites a mano. */\n"
         f"const CATEGORIAS_BASE = {js(categorias)};\n"
         f"const CATEGORIAS_EXTRA = {js(perfiles['extra'])};\n"
         f"const PERFILES = {js(perfiles['perfiles'])};\n"
         "// Las de esta cuenta. leerConfig_() las cambia por las de la pestaña Categorias.\n"
         "let CATEGORIAS = CATEGORIAS_BASE;\n")
partes = [texto if n == "Categorias" else (AS / f"{n}.js").read_text("utf-8") for n in ORDEN]
unido = "/** Tamiz Mail AI: todos los archivos en uno, para pegar en el editor. Generado. */\n\n" + "\n".join(partes)

salidas = {AS / "Categorias.js": texto, AS / "dist" / "Tamiz.js": unido}
viejos = [r for r, t in salidas.items() if not r.exists() or r.read_text("utf-8") != t]
if "--revisar" in sys.argv:
    if viejos:
        sys.exit("Sin actualizar: " + ", ".join(str(r.relative_to(RAIZ)) for r in viejos) + ". Ejecuta scripts/generar_apps_script.py")
else:
    for r, t in salidas.items():
        r.parent.mkdir(exist_ok=True)
        r.write_text(t, "utf-8")
print("Apps Script al día")
