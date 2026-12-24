"""Crea valores secretos nuevos. Uso: python -m app.clave cuenta | python -m app.clave panel"""
import getpass
import secrets
import sys

from .seguridad import crear_hash

if __name__ == "__main__":
    if sys.argv[1:] == ["cuenta"]:
        print(secrets.token_urlsafe(48))
    elif sys.argv[1:] == ["panel"]:
        clave = getpass.getpass("Contraseña del panel (mínimo 12 caracteres): ")
        if len(clave) < 12:
            sys.exit("Es muy corta")
        print("PANEL_PASSWORD_HASH=" + crear_hash(clave))
        print("SESSION_SECRET=" + secrets.token_urlsafe(48))
    else:
        sys.exit(__doc__)
