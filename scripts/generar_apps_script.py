"""Genera Categorias.js desde config/ y un solo archivo para pegar desde la tablet.

Con --revisar falla si los archivos generados no están al día (lo usa CI).
"""
import json
import sys
from pathlib import Path

RAIZ = Path(__file__).parent.parent
AS = RAIZ / "apps-script"
ORDEN = ["Categorias", "Reglas", "Enmascarado", "Hoja", "Formato", "Gmail", "Api", "Postulaciones", "Principal", "Resumen", "Extensiones", "Menu"]

categorias = json.loads((RAIZ / "config" / "categorias.json").read_text("utf-8"))["categorias"]
texto = ("/** Archivo generado desde config/categorias.json. No lo edites a mano. */\n"
         "const CATEGORIAS = " + json.dumps(categorias, ensure_ascii=False, indent=2) + ";\n")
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
