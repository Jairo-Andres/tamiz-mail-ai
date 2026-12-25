"""Contratos de entrada de la API."""
from datetime import datetime
from typing import Annotated, Literal

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field

from .categorias import Categoria

Hash = Annotated[str, Field(pattern=r"^[0-9a-f]{16,64}$")]
RunId = Annotated[str, Field(pattern=r"^[0-9a-fA-F-]{36}$")]
Dominio = Annotated[str, Field(max_length=253, pattern=r"^[^\s@/<>]*$")]


class Estricto(BaseModel):
    model_config = ConfigDict(extra="forbid")


class RunRef(Estricto):
    id: RunId
    mode: Literal["simulacion", "real"]
    started_at: AwareDatetime


class Item(Estricto):
    thread_hash: Hash
    last_message_at: AwareDatetime
    gmail_ref: str | None = Field(None, max_length=40, pattern=r"^[A-Za-z0-9_-]+$")
    domain: Dominio = ""
    subject: str = Field("", max_length=200)
    snippet: str = Field("", max_length=600)
    active_signal: bool = False


class ClassifyIn(Estricto):
    run: RunRef
    items: list[Item] = Field(max_length=20)


class Resultado(BaseModel):
    thread_hash: str
    status: Literal["classified", "review", "pending"]
    decision_id: int | None = None
    category: str | None = None
    priority: str | None = None
    source: str | None = None
    reason: str | None = None
    retry_at: datetime | None = None
    cached: bool = False


class RunFin(RunRef):
    finished_at: AwareDatetime
    total: int = Field(ge=0)
    skipped: int = Field(0, ge=0)
    sensitive: int = Field(0, ge=0)
    errors: int = Field(0, ge=0)


class DecisionLocal(Estricto):
    thread_hash: Hash
    last_message_at: AwareDatetime
    gmail_ref: str | None = Field(None, max_length=40, pattern=r"^[A-Za-z0-9_-]+$")
    domain: Dominio = ""
    category: str
    source: Literal["regla", "revision", "correccion"]
    reason: str = Field("", max_length=160)


class AccionIn(Estricto):
    thread_hash: Hash
    type: Literal["label", "archive"]
    applied: bool


Estado = Literal["Enviada", "En proceso", "Prueba", "Entrevista", "Oferta", "Rechazada", "Sin respuesta", "Cerrada"]


class ActionsIn(Estricto):
    run: RunFin
    funnel: dict[Estado, Annotated[int, Field(ge=0)]] | None = None
    decisions: list[DecisionLocal] = Field([], max_length=1000)
    actions: list[AccionIn] = Field([], max_length=2000)


class Deshecho(Estricto):
    run_id: RunId
    thread_hash: Hash


class AckIn(Estricto):
    undone_items: list[Deshecho] = Field([], max_length=1000)
    undone_runs: list[RunId] = []
    corrections: list[int] = []


class CategoriasIn(Estricto):
    version: str = Field(pattern=r"^[0-9a-f]{8,64}$")
    categories: list[Categoria] = Field(min_length=1, max_length=40)


class Grupo(Estricto):
    id: int
    domain: Dominio = ""
    count: int = Field(ge=1)
    subjects: list[Annotated[str, Field(max_length=200)]] = Field([], max_length=5)


class Propuesta(Estricto):
    name: str = Field(min_length=1, max_length=60)
    description: str = Field("", max_length=300)
    priority: Literal["alta", "media", "baja"] = "media"


class SuggestIn(Estricto):
    stage: Literal["propose", "assign"]
    groups: list[Grupo] = Field(min_length=1, max_length=50)
    categories: list[Propuesta] = Field([], max_length=40)
    draft: list[Propuesta] = Field([], max_length=12)
    library: list[Propuesta] = Field([], max_length=60)
    limit: int = Field(8, ge=1, le=12)


class LearnIn(Estricto):
    domain: Dominio = ""
    subject: str = Field("", max_length=200)
    snippet: str = Field("", max_length=600)
    category: str


class SearchIn(Estricto):
    text: str = Field(min_length=1, max_length=800)
    limit: int = Field(3, ge=1, le=10)


class DraftIn(Estricto):
    text: str = Field(min_length=1, max_length=3500)
    context: list[Annotated[str, Field(max_length=900)]] = Field([], max_length=5)


class LoginIn(Estricto):
    password: str = Field("", max_length=200)


class CorrectionIn(Estricto):
    decision_id: int
    category: str


class RuleIn(Estricto):
    account: str = Field(max_length=60)
    domain: Dominio = ""
    subject_contains: str = Field("", max_length=120)
    category: str
    active: bool = True


class CuentaIn(Estricto):
    name: str = Field(pattern=r"^[a-z0-9][a-z0-9_-]{0,39}$")


class RulePatch(Estricto):
    subject_contains: str | None = Field(None, max_length=120)
    active: bool | None = None
