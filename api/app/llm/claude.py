"""Claude Code en modo no interactivo, sin herramientas ni configuración local.

Usa CLAUDE_CODE_OAUTH_TOKEN (solo para las cuentas propias del autor) o
ANTHROPIC_API_KEY. El texto va por la entrada estándar, nunca como argumento.
"""
import json
import os
import subprocess
import tempfile
import threading

from ..config import ajustes
from . import ErrorProveedor

# Un proceso a la vez: el plan gratuito de Render tiene 512 MB.
_turno = threading.Lock()


def comando(sistema: str, esquema: dict) -> list[str]:
    a = ajustes()
    return [
        a.claude_bin, "-p", "--model", a.claude_model, "--output-format", "json",
        "--json-schema", json.dumps(esquema), "--system-prompt", sistema,
        "--tools", "", "--disallowedTools", "mcp__*", "--strict-mcp-config", "--setting-sources", "",
        "--disable-slash-commands", "--no-session-persistence",
    ]


def generar(sistema: str, texto: str, esquema: dict) -> dict:
    a = ajustes()
    with tempfile.TemporaryDirectory() as vacia:
        # El proceso no hereda las demás claves del servicio.
        entorno = {
            "PATH": os.environ.get("PATH", ""), "HOME": a.claude_home or vacia, "LANG": "C.UTF-8",
            "CLAUDE_CODE_DISABLE_NONESSENTIAL_TRAFFIC": "1", "DISABLE_AUTOUPDATER": "1",
        }
        for k in ("CLAUDE_CODE_OAUTH_TOKEN", "ANTHROPIC_API_KEY"):
            if os.environ.get(k):
                entorno[k] = os.environ[k]
        if not _turno.acquire(timeout=a.llm_timeout):
            raise ErrorProveedor("ocupado")
        try:
            r = subprocess.run(comando(sistema, esquema), input=texto, capture_output=True, text=True,
                               timeout=a.llm_timeout, cwd=vacia, env=entorno, check=False)
        except subprocess.TimeoutExpired:
            raise ErrorProveedor("tardó demasiado") from None
        except OSError:
            raise ErrorProveedor("Claude Code no está instalado") from None
        finally:
            _turno.release()
    try:
        d = json.loads(r.stdout)
    except ValueError:
        raise ErrorProveedor(f"salida no válida (código {r.returncode})") from None
    if d.get("is_error") or not isinstance(d.get("structured_output"), dict):
        raise ErrorProveedor(f"error {d.get('api_error_status') or d.get('subtype') or 'desconocido'}")
    return d["structured_output"]
