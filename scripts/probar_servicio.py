"""Comprueba el servicio desplegado con peticiones firmadas y los correos inventados.

Uso: python scripts/probar_servicio.py URL [cuenta]
Lee la clave de .env.render y no la envía: solo firma con ella. Trabaja en modo simulación.
"""
import hashlib
import hmac
import json
import subprocess
import sys
import time
import uuid
from datetime import UTC, datetime
from pathlib import Path

import httpx

RAIZ = Path(__file__).resolve().parent.parent
URL, CUENTA = sys.argv[1].rstrip("/"), (sys.argv[2:] or ["personal"])[0]
ENV = dict(x.split("=", 1) for x in (RAIZ / ".env.render").read_text("utf-8").splitlines() if "=" in x)
SECRETO = json.loads(ENV["TAMIZ_ACCOUNTS"])[CUENTA]["secret"]
NODE = """
const { crearEntorno, CORREOS } = require('./apps-script/pruebas/google_falso.js');
const { g } = crearEntorno([]);
console.log(JSON.stringify(CORREOS.filter((c) => c.via === 'llm').map((c) => {
  const m = { de: c.de, dominio: g.dominioDe(c.de), asunto: c.asunto, texto: c.cuerpo };
  const e = g.prepararParaApi(m, ['Camilo']);
  return { domain: m.dominio, subject: e.subject, snippet: e.snippet, active_signal: g.hayIndicioDeProceso(m), esperada: c.categoria };
})));
"""


def pedir(ruta: str, datos: dict, secreto: str = SECRETO) -> httpx.Response:
    cuerpo, ts = json.dumps(datos).encode(), str(int(time.time()))
    firma = hmac.new(secreto.encode(), "\n".join([ts, "POST", ruta, ""]).encode() + cuerpo, hashlib.sha256).hexdigest()
    return httpx.post(URL + ruta, content=cuerpo, timeout=100, headers={
        "Content-Type": "application/json", "X-Tamiz-Account": CUENTA, "X-Tamiz-Timestamp": ts, "X-Tamiz-Signature": firma})


print("Salud:", httpx.get(URL + "/health", timeout=100).json())
ahora = datetime.now(UTC).isoformat()
run = {"id": str(uuid.uuid4()), "mode": "simulacion", "started_at": ahora}
print("Firma falsa:", pedir("/v1/classify", {"run": run, "items": []}, "x" * 40).status_code, "(debe ser 401)")
casos = json.loads(subprocess.run(["node", "-e", NODE], cwd=RAIZ, capture_output=True, text=True, check=True).stdout)
aciertos = pendientes = 0
for i in range(0, len(casos), 4):
    lote = casos[i:i + 4]
    items = [{k: v for k, v in c.items() if k != "esperada"} | {
        "thread_hash": hashlib.sha256(f"{run['id']}:{i + j}".encode()).hexdigest()[:40], "last_message_at": ahora} for j, c in enumerate(lote)]
    t = time.time()
    r = pedir("/v1/classify", {"run": run, "items": items})
    if r.status_code != 200:
        sys.exit(f"Error {r.status_code}: {r.text[:200]}")
    for c, x in zip(lote, r.json()["results"], strict=True):
        aciertos += x["category"] == c["esperada"]
        pendientes += x["status"] == "pending"
        print(f"  {x['status']:10} {x['category']} | esperada {c['esperada']} | {c['subject'][:50]}")
    print(f"  lote en {time.time() - t:.0f} s")
print(f"{aciertos}/{len(casos)} aciertos, {pendientes} pendientes. Ejecución {run['id']}")
