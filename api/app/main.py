"""Punto de entrada: API, panel y conector opcional en un solo servicio."""
import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from sqlalchemy import text
from sqlalchemy.orm import Session

from . import demo
from .config import ajustes
from .db import motor, preparar
from .rutas_panel import rutas as rutas_panel
from .rutas_script import rutas as rutas_script
from .seguridad import LimiteCuerpo

logging.basicConfig(level=logging.INFO, format="%(levelname)s %(name)s %(message)s")
for _n in ("httpx", "httpx2"):  # Sus registros incluyen direcciones completas, como la del webhook.
    logging.getLogger(_n).setLevel(logging.WARNING)
CSP = "default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'; form-action 'self'"


def crear_app() -> FastAPI:
    a = ajustes()
    mcp_app = None
    if a.mcp_token:
        if len(a.mcp_token) < 32:
            raise RuntimeError("MCP_TOKEN debe tener al menos 32 caracteres")
        from . import mcp_server
        mcp_app = mcp_server.aplicacion()

    @asynccontextmanager
    async def ciclo(_: FastAPI):
        preparar()
        if a.demo:
            with Session(motor()) as s:
                demo.sembrar_si_vacia(s)
        if mcp_app:
            async with mcp_server.servidor.session_manager.run():
                yield
        else:
            yield

    app = FastAPI(title="Tamiz Mail AI", version="1.0.0", lifespan=ciclo)
    app.include_router(rutas_script)
    app.include_router(rutas_panel)
    app.add_middleware(LimiteCuerpo)

    @app.middleware("http")
    async def cabeceras(request: Request, siguiente):
        r = await siguiente(request)
        r.headers["X-Content-Type-Options"] = "nosniff"
        r.headers["Referrer-Policy"] = "no-referrer"
        if request.url.path.startswith("/v1"):
            r.headers["Cache-Control"] = "no-store"
        elif not request.url.path.startswith(("/docs", "/redoc")):
            r.headers["Content-Security-Policy"] = CSP
        return r

    @app.get("/health", include_in_schema=False)
    def salud():
        try:
            with motor().connect() as con:
                con.execute(text("select 1"))
        except Exception:
            return JSONResponse({"ok": False}, 503)
        return {"ok": True}

    if mcp_app:
        app.mount("/mcp", mcp_server.ConToken(mcp_app))

    if a.panel_dist.is_dir():
        app.mount("/assets", StaticFiles(directory=a.panel_dist / "assets"), name="assets")

        @app.get("/{ruta:path}", include_in_schema=False)
        def panel(ruta: str):
            if ruta.startswith(("v1/", "mcp")):
                return JSONResponse({"detail": "No existe"}, 404)
            if ruta in ("favicon.svg", "compartir.jpg"):
                return FileResponse(a.panel_dist / ruta)
            return FileResponse(a.panel_dist / "index.html", headers={"Cache-Control": "no-cache"})
    return app


app = crear_app()
