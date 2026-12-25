"""Firma de Apps Script, sesión del panel y límites."""
import base64
import hashlib
import hmac
import re
import secrets
import threading
import time
from collections import defaultdict, deque

from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session
from starlette.concurrency import run_in_threadpool

from . import cuentas
from .config import Cuenta, ajustes
from .db import motor

VENTANA = 300
MAX_CUERPO = 256 * 1024
DURACION_SESION = 7 * 24 * 3600
COOKIE = "tamiz_sesion"
_secreto_temporal = secrets.token_hex(32)


class Limitador:
    """Límite de frecuencia en memoria: el servicio usa una sola instancia."""

    def __init__(self, maximo: int, segundos: int):
        self.maximo, self.segundos = maximo, segundos
        self.usos: dict[str, deque] = defaultdict(deque)
        self.candado = threading.Lock()

    def usar(self, clave: str) -> None:
        t = time.monotonic()
        with self.candado:
            q = self.usos[clave]
            while q and q[0] < t - self.segundos:
                q.popleft()
            if len(q) >= self.maximo:
                raise HTTPException(429, "Demasiadas peticiones", headers={"Retry-After": str(self.segundos)})
            q.append(t)


class Repetidas:
    """Firmas ya usadas mientras siguen vigentes. Vive en memoria, como los límites."""

    def __init__(self):
        self.vistas: dict[str, float] = {}
        self.candado = threading.Lock()

    def es_nueva(self, firma: str) -> bool:
        t = time.time()
        with self.candado:
            self.vistas = {f: v for f, v in self.vistas.items() if v > t}
            if firma in self.vistas:
                return False
            self.vistas[firma] = t + 2 * VENTANA
            return True


repetidas = Repetidas()
limite_cuenta = Limitador(120, 60)
limite_login = Limitador(20, 60)


class LimiteCuerpo:
    """Corta cuerpos grandes aunque no declaren su tamaño."""

    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        partes, total, mas = [], 0, True
        while mas:
            m = await receive()
            if m["type"] != "http.request":
                return None
            total += len(m.get("body", b""))
            if total > MAX_CUERPO:
                await send({"type": "http.response.start", "status": 413, "headers": [(b"content-type", b"application/json"), (b"connection", b"close")]})
                return await send({"type": "http.response.body", "body": b'{"detail":"Cuerpo demasiado grande"}'})
            partes.append(m.get("body", b""))
            mas = m.get("more_body", False)
        entregado = False

        async def repetir():
            nonlocal entregado
            if not entregado:
                entregado = True
                return {"type": "http.request", "body": b"".join(partes), "more_body": False}
            return await receive()
        return await self.app(scope, repetir, send)


def firmar(secreto: str, ts: str, metodo: str, ruta: str, cuerpo: bytes) -> str:
    return hmac.new(secreto.encode(), "\n".join([ts, metodo, ruta, ""]).encode() + cuerpo, hashlib.sha256).hexdigest()


def _cuenta(nombre: str) -> Cuenta | None:
    with Session(motor()) as s:
        return cuentas.obtener(s, nombre)


async def cuenta_firmada(request: Request) -> str:
    """Devuelve la cuenta si la firma es válida y reciente."""
    nombre = request.headers.get("x-tamiz-account", "")
    ts = request.headers.get("x-tamiz-timestamp", "")
    firma = request.headers.get("x-tamiz-signature", "")
    cuenta = await run_in_threadpool(_cuenta, nombre[:60])
    ruta = request.url.path + (f"?{request.url.query}" if request.url.query else "")
    # Se calcula también con cuentas inexistentes para no delatar cuáles hay.
    esperada = firmar(cuenta.secret if cuenta else _secreto_temporal, ts, request.method, ruta, await request.body())
    if not hmac.compare_digest(esperada.encode(), firma.encode()) or not cuenta:
        raise HTTPException(401, "Firma no válida")
    if not re.fullmatch(r"\d{10}", ts) or abs(time.time() - int(ts)) > VENTANA:
        raise HTTPException(401, "Petición vencida")
    limite_cuenta.usar(nombre)
    # Una lectura repetida no cambia nada; una escritura copiada de la red se rechaza.
    if request.method != "GET" and not repetidas.es_nueva(firma):
        raise HTTPException(409, "Petición repetida")
    return nombre


def crear_hash(clave: str) -> str:
    sal = secrets.token_bytes(16)
    d = hashlib.scrypt(clave.encode(), salt=sal, n=2**14, r=8, p=1)
    return "scrypt:" + base64.urlsafe_b64encode(sal).decode() + ":" + base64.urlsafe_b64encode(d).decode()


def verificar_clave(clave: str, guardado: str) -> bool:
    try:
        _, sal, d = guardado.split(":")
        calculado = hashlib.scrypt(clave.encode(), salt=base64.urlsafe_b64decode(sal), n=2**14, r=8, p=1)
        return hmac.compare_digest(calculado, base64.urlsafe_b64decode(d))
    except ValueError:
        return False


def _firma_sesion(datos: str) -> str:
    secreto = ajustes().session_secret or _secreto_temporal
    return hmac.new(secreto.encode(), b"sesion:" + datos.encode(), hashlib.sha256).hexdigest()


def crear_sesion() -> str:
    datos = f"{int(time.time()) + DURACION_SESION}.{secrets.token_hex(8)}"
    return f"{datos}.{_firma_sesion(datos)}"


def panel(request: Request) -> None:
    partes = request.cookies.get(COOKIE, "").rsplit(".", 1)
    if len(partes) != 2 or not hmac.compare_digest(_firma_sesion(partes[0]).encode(), partes[1].encode()) or \
            int(partes[0].split(".")[0]) < time.time():
        raise HTTPException(401, "Inicia sesión")


Panel = Depends(panel)
