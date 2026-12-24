"""Categorías leídas del archivo de configuración."""
import json
from functools import lru_cache

from pydantic import BaseModel

from .config import ajustes

REVISAR = "por_revisar"
NO_SE = "no_se"


class Categoria(BaseModel):
    id: str
    nombre: str
    descripcion: str
    archivar: bool
    prioridad: str
    solo_reglas: bool = False


@lru_cache
def categorias() -> dict[str, Categoria]:
    datos = json.loads(ajustes().tamiz_categorias.read_text("utf-8"))
    lista = {c["id"]: Categoria(**c) for c in datos["categorias"]}
    if REVISAR not in lista or lista[REVISAR].archivar:
        raise ValueError("La categoría por_revisar es obligatoria y no puede archivar")
    return lista


def para_ia() -> list[Categoria]:
    """Las que un modelo puede elegir: ni las sensibles ni la de revisión."""
    return [c for c in categorias().values() if not c.solo_reglas and c.id != REVISAR]
