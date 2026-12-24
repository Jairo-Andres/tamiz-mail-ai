"""Mide un proveedor real con los correos inventados que las reglas no resuelven.

Uso: python scripts/evaluar_llm.py claude   (o gemini, con GEMINI_API_KEY)
Pasa por el enmascarado real de Apps Script, así que mide lo mismo que en producción.
"""
import json
import os
import subprocess
import sys
import time
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "api"))
os.environ.setdefault("CLAUDE_HOME", str(Path.home()))
os.environ.setdefault("TAMIZ_ACCOUNTS", "{}")
from app import llm  # noqa: E402
from app.categorias import categorias  # noqa: E402

NODE = """
const { crearEntorno, CORREOS } = require('./apps-script/pruebas/google_falso.js');
const { g } = crearEntorno([]);
const x = CORREOS.filter((c) => c.via === 'llm').map((c) => {
  const m = { de: c.de, dominio: g.dominioDe(c.de), asunto: c.asunto, texto: c.cuerpo };
  const e = g.prepararParaApi(m, ['Camilo']);
  return { id: c.id, domain: m.dominio, subject: e.subject, snippet: e.snippet, esperada: c.categoria, indicio: g.hayIndicioDeProceso(m), problema: e.problema };
});
console.log(JSON.stringify(x));
"""
casos = json.loads(subprocess.run(["node", "-e", NODE], cwd=RAIZ, capture_output=True, text=True, check=True).stdout)
aciertos = importantes = revision = 0
inicio = time.time()
for i in range(0, len(casos), 5):
    lote = casos[i:i + 5]
    r = llm.clasificar([sys.argv[1]], [{k: c[k] for k in ("id", "domain", "subject", "snippet")} for c in lote])
    for c in lote:
        e = r.get(c["id"])
        cat = e.category if e and e.category != "no_se" else "por_revisar"
        if categorias()[cat].archivar and c["indicio"]:
            cat = "por_revisar"
        bien = cat == c["esperada"]
        aciertos += bien
        revision += cat == "por_revisar"
        importantes += categorias()[cat].archivar and not categorias()[c["esperada"]].archivar
        print("bien " if bien else "OTRA ", c["id"], c["subject"], "->", cat, "| esperada:", c["esperada"], "|", e and e.reason)
print(f"{sys.argv[1]}: {aciertos}/{len(casos)} aciertos, {revision} a revisión, {importantes} importantes archivados, {time.time() - inicio:.0f} s")
