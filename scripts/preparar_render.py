"""Prueba tus claves y crea .env.render, listo para pegar en Render.

Uso: .venv/bin/python scripts/preparar_render.py [cuenta ...]     (por defecto: personal)
Las claves se piden sin mostrarlas y solo se guardan en ese archivo, que git ignora.
"""
import json
import os
import re
import secrets
import sys
from getpass import getpass
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
SALIDA = RAIZ / ".env.render"
sys.path.insert(0, str(RAIZ / "api"))


def pedir(texto: str, valido, error: str) -> str:
    while True:
        v = getpass(texto + ": ").strip()
        if valido(v):
            return v
        print("  " + error)


def main() -> None:
    cuentas = sys.argv[1:] or ["personal"]
    if not all(re.fullmatch(r"[a-z0-9_-]{1,60}", c) for c in cuentas):
        sys.exit("Usa minúsculas, números, guion o guion bajo en los nombres de cuenta")
    if SALIDA.exists() and input(f"{SALIDA.name} ya existe. ¿Reemplazarlo crea claves nuevas? Escribe SI: ") != "SI":
        sys.exit("Sin cambios")

    print("Lo que pegues no se verá en pantalla.\n")
    base = pedir("1. Conexión de Supabase (Connect > Transaction pooler, con tu contraseña)",
                 lambda v: re.match(r"postgres(ql)?://[^:]+:.+@.+:6543/\w+", v) and "[" not in v,
                 "Debe empezar por postgresql://, usar el puerto 6543 y llevar la contraseña en lugar de [YOUR-PASSWORD]")
    token = pedir("2. Token de Claude (lo da `claude setup-token`)", lambda v: v.startswith("sk-ant-"), "Debe empezar por sk-ant-")
    clave = pedir("3. Contraseña nueva para el panel", lambda v: len(v) >= 12, "Usa al menos 12 caracteres")
    if getpass("   Repítela: ").strip() != clave:
        sys.exit("No coinciden")

    os.environ |= {"DATABASE_URL": base, "CLAUDE_CODE_OAUTH_TOKEN": token, "TAMIZ_ACCOUNTS": "{}", "DEMO": "0"}
    os.environ.pop("CLAUDE_HOME", None)
    from app import llm
    from app.db import motor
    from app.seguridad import crear_hash
    from sqlalchemy import text

    print("\nProbando Supabase…")
    try:
        with motor().connect() as con:
            print("  Bien:", con.execute(text("select count(*) from tamiz_migraciones")).scalar(), "migraciones aplicadas")
    except Exception as e:
        sys.exit(f"  No se pudo conectar ({type(e).__name__}). Revisa la conexión y la contraseña.")
    print("Probando Claude con un correo inventado…")
    try:
        r = llm.clasificar(["claude"], [{"id": 1, "domain": "tienda.example", "subject": "50 % de descuento hoy", "snippet": "Compra tus zapatos con envío gratis."}])
        print("  Bien:", r[1].category)
    except (llm.ErrorProveedor, KeyError) as e:
        sys.exit(f"  Claude no respondió: {e}")

    secretos = {c: {"secret": secrets.token_urlsafe(48), "providers": ["claude"]} for c in cuentas}
    lineas = {
        "DATABASE_URL": base, "CLAUDE_CODE_OAUTH_TOKEN": token,
        "TAMIZ_ACCOUNTS": json.dumps(secretos, separators=(",", ":")),
        "PANEL_PASSWORD_HASH": crear_hash(clave), "SESSION_SECRET": secrets.token_urlsafe(48),
    }
    SALIDA.unlink(missing_ok=True)
    with os.fdopen(os.open(SALIDA, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as f:
        f.writelines(f"{k}={v}\n" for k, v in lineas.items())
    print(f"\nListo: {SALIDA}\nPega su contenido en Render > tamiz-mail-ai-api > Environment > Add from .env, guarda y borra el archivo.")
    print("Antes de borrarlo, copia el «secret» de cada cuenta: lo pide el menú Tamiz de su hoja de Google.")


if __name__ == "__main__":
    main()
