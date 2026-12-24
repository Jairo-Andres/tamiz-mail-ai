"""Configuración por variables de entorno. Ninguna clave vive en el repositorio (RNF03)."""
import json
from functools import lru_cache
from pathlib import Path

from pydantic import BaseModel, Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

RAIZ = Path(__file__).resolve().parents[2]


class Cuenta(BaseModel):
    secret: str = Field(min_length=32)
    # Orden de proveedores: si el primero falla o agota su cuota, sigue el otro.
    providers: list[str] = ["gemini"]


class Ajustes(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    database_url: str = "sqlite:///tamiz.db"
    tamiz_accounts: dict[str, Cuenta] = {}
    tamiz_categorias: Path = RAIZ / "config" / "categorias.json"
    zona: str = "America/Bogota"
    datos: Path = RAIZ / "datos"
    panel_dist: Path = RAIZ / "panel" / "dist"

    panel_password_hash: str = ""
    session_secret: str = ""
    demo: bool = False

    gemini_api_key: str = ""
    gemini_model: str = "gemini-3.5-flash-lite"
    claude_model: str = "haiku"
    claude_bin: str = "claude"
    claude_home: str = ""
    llm_batch: int = Field(5, ge=1, le=10)
    llm_timeout: int = 50
    max_intentos: int = 8

    cola: str = "sql"
    sqs_url: str = ""

    modelo_local: bool = False
    modelo_umbral: float = 0.75
    rag: bool = False
    embedder: str = "local"
    mcp_token: str = ""
    alert_webhook_url: str = ""

    @field_validator("database_url")
    @classmethod
    def _psycopg(cls, v: str) -> str:
        for viejo in ("postgres://", "postgresql://"):
            if v.startswith(viejo):
                return "postgresql+psycopg://" + v[len(viejo):]
        return v

    @field_validator("tamiz_accounts", mode="before")
    @classmethod
    def _cuentas(cls, v):
        return json.loads(v or "{}") if isinstance(v, str) else v


@lru_cache
def ajustes() -> Ajustes:
    return Ajustes()
