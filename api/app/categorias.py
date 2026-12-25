"""Categorías: las del archivo de configuración o las que cada cuenta define en su hoja."""
import json
from functools import lru_cache
from typing import Literal

from pydantic import BaseModel, ConfigDict, Field
from sqlalchemy.orm import Session

from .config import ajustes
from .db import AccountCategories, ahora

REVISAR = "por_revisar"
NO_SE = "no_se"
FIJAS = ("seguridad_cuentas", "salud")  # Nunca archivan ni las decide un modelo.
ORDEN = {"alta": 0, "media": 1, "baja": 2}


class Categoria(BaseModel):
    model_config = ConfigDict(str_strip_whitespace=True)

    id: str = Field(pattern=r"^[a-z0-9_]{2,40}$")
    nombre: str = Field(min_length=1, max_length=60, pattern=r"^[^/\n\r]+$")
    descripcion: str = Field("", max_length=300, pattern=r"^[^\n\r]*$")
    archivar: bool = False
    prioridad: Literal["alta", "media", "baja"] = "media"
    solo_reglas: bool = False
    activa: bool = True


@lru_cache
def categorias() -> dict[str, Categoria]:
    """Las iniciales, para una cuenta que todavía no ha enviado las suyas."""
    datos = json.loads(ajustes().tamiz_categorias.read_text("utf-8"))
    return comprobar([Categoria(**c) for c in datos["categorias"]])


def comprobar(lista: list[Categoria]) -> dict[str, Categoria]:
    """Los controles que ninguna configuración puede quitar."""
    cats = {c.id: c for c in lista}
    if len(cats) != len(lista) or NO_SE in cats:
        raise ValueError("Hay identificadores repetidos o reservados")
    if REVISAR not in cats or cats[REVISAR].archivar or not cats[REVISAR].activa:
        raise ValueError("La categoría por_revisar es obligatoria y no puede archivar")
    if any(c.archivar or not c.solo_reglas for k, c in cats.items() if k in FIJAS):
        raise ValueError("Salud y Seguridad se deciden solo en Google y no pueden archivar")
    return cats


def de_cuenta(s: Session, cuenta: str) -> dict[str, Categoria]:
    """Incluye las desactivadas: hacen falta para nombrar las decisiones antiguas."""
    fila = s.get(AccountCategories, cuenta)
    return {c["id"]: Categoria(**c) for c in fila.data} if fila else categorias()


def activas(cats: dict[str, Categoria]) -> dict[str, Categoria]:
    return {k: c for k, c in cats.items() if c.activa}


def version_de(s: Session, cuenta: str) -> str:
    fila = s.get(AccountCategories, cuenta)
    return fila.version if fila else ""


def guardar_de_cuenta(s: Session, cuenta: str, version: str, lista: list[Categoria]) -> None:
    nuevas = comprobar(lista)
    # Una categoría borrada de la hoja queda inactiva: las decisiones viejas conservan su nombre.
    quitadas = [c.model_copy(update={"activa": False}) for k, c in de_cuenta(s, cuenta).items() if k not in nuevas]
    datos = [c.model_dump() for c in (*nuevas.values(), *quitadas)]
    s.merge(AccountCategories(account=cuenta, version=version, data=datos, updated_at=ahora()))


def para_ia(cats: dict[str, Categoria] | None = None) -> list[Categoria]:
    """Las que un modelo puede elegir, de mayor a menor prioridad: ni las sensibles ni la de revisión."""
    lista = (categorias() if cats is None else cats).values()
    return sorted((c for c in lista if c.activa and not c.solo_reglas and c.id != REVISAR), key=lambda c: ORDEN[c.prioridad])
