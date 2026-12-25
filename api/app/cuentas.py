"""Cuentas de correo: las de TAMIZ_ACCOUNTS y las que se conectan desde el panel.

De las segundas la base no guarda la clave, solo un valor al azar. La clave se
calcula con SESSION_SECRET, así que leer la base no permite firmar peticiones.
"""
import base64
import hashlib
import hmac
import secrets

from sqlalchemy import select
from sqlalchemy.orm import Session

from .config import Cuenta, ajustes
from .db import Account


def _clave(nombre: str, sal: str) -> str:
    d = hmac.new(ajustes().session_secret.encode(), f"cuenta:{nombre}:{sal}".encode(), hashlib.sha512).digest()
    return base64.urlsafe_b64encode(d).decode().rstrip("=")


def obtener(s: Session, nombre: str) -> Cuenta | None:
    fijas = ajustes().tamiz_accounts
    if nombre in fijas:
        return fijas[nombre]
    fila = s.get(Account, nombre) if ajustes().session_secret else None
    if not fila or not fila.active:
        return None
    # Usa los mismos proveedores que la primera cuenta configurada.
    primera = next(iter(fijas.values()), None)
    return Cuenta(secret=_clave(nombre, fila.salt), **({"providers": primera.providers} if primera else {}))


def nombres(s: Session) -> set[str]:
    return set(ajustes().tamiz_accounts) | set(s.scalars(select(Account.name).where(Account.active.is_(True))))


def conectar(s: Session, nombre: str) -> str:
    """Crea la cuenta o le cambia la clave. Devuelve la clave, que no se vuelve a mostrar."""
    sal = secrets.token_hex(32)
    fila = s.get(Account, nombre)
    if fila:
        fila.salt, fila.active = sal, True
    else:
        s.add(Account(name=nombre, salt=sal))
    s.commit()
    return _clave(nombre, sal)
