"""Ejecuta alertas.json en un n8n real con Docker. Solo cambia Telegram por un receptor local.

Uso: python n8n/probar.py   (necesita Docker y api/requirements.txt)
"""
import json
import os
import subprocess
import sys
import tempfile
import time
import urllib.request
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
from threading import Thread

RAIZ = Path(__file__).resolve().parent.parent
IMAGEN = "docker.n8n.io/n8nio/n8n:latest"
recibidos = []


class Receptor(BaseHTTPRequestHandler):
    def do_POST(self):
        recibidos.append(json.loads(self.rfile.read(int(self.headers["Content-Length"])))["text"])
        self.send_response(200)
        self.end_headers()
        self.wfile.write(b"{}")

    def log_message(self, *_):
        pass


def docker(*args, **kw):
    return subprocess.run(["docker", *args], check=True, text=True, **kw)


flujo = json.loads((RAIZ / "n8n" / "alertas.json").read_text("utf-8")) | {"id": "tamizalertas0001"}
for n in flujo["nodes"]:
    if n["type"] == "n8n-nodes-base.telegram":
        n["type"], n["typeVersion"] = "n8n-nodes-base.httpRequest", 4.2
        n["parameters"] = {"method": "POST", "url": "http://127.0.0.1:9999/", "sendBody": True,
                           "bodyParameters": {"parameters": [{"name": "text", "value": n["parameters"]["text"]}]}, "options": {}}

Thread(target=HTTPServer(("127.0.0.1", 9999), Receptor).serve_forever, daemon=True).start()
with tempfile.TemporaryDirectory() as tmp:
    archivo = Path(tmp) / "flujo.json"
    archivo.write_text(json.dumps(flujo), "utf-8")
    os.chmod(tmp, 0o755)
    base = ["--rm", "-v", "tamiz_n8n:/home/node/.n8n", "-v", f"{tmp}:/flujo:ro", "--network", "host"]
    try:
        docker("run", *base, IMAGEN, "import:workflow", "--input=/flujo/flujo.json")
        docker("run", *base, IMAGEN, "publish:workflow", "--id=tamizalertas0001")
        docker("run", "-d", "--name", "tamiz-n8n", *base, IMAGEN, stdout=subprocess.DEVNULL)
        os.environ |= {"ALERT_WEBHOOK_URL": "http://127.0.0.1:5678/webhook/tamiz-alertas", "TAMIZ_ACCOUNTS": "{}"}
        sys.path.insert(0, str(RAIZ / "api"))
        for _ in range(60):
            try:
                urllib.request.urlopen("http://127.0.0.1:5678/healthz/readiness", timeout=2)
                break
            except OSError:
                time.sleep(1)
        for _ in range(30):  # El servidor responde antes de registrar los webhooks.
            r = subprocess.run(["docker", "logs", "tamiz-n8n"], check=False, capture_output=True, text=True)
            if "Activated workflow" in r.stdout + r.stderr:
                break
            time.sleep(0.5)
        from app.alertas import avisar
        avisar("errores", {"account": "personal", "count": 3})
        avisar("importantes", {"account": "trabajo", "count": 2})
        for _ in range(20):
            if len(recibidos) == 2:
                break
            time.sleep(0.5)
        print(recibidos)
        if sorted(recibidos) != ["Tamiz: 2 correos importantes en la cuenta trabajo.",
                                 "Tamiz: 3 errores en la cuenta personal. Revisa la hoja Ejecuciones."]:
            subprocess.run(["docker", "logs", "tamiz-n8n"], check=False)
            sys.exit("Los avisos no llegaron como se esperaba")
    finally:
        subprocess.run(["docker", "rm", "-f", "tamiz-n8n"], check=False, capture_output=True)
        subprocess.run(["docker", "volume", "rm", "tamiz_n8n"], check=False, capture_output=True)
