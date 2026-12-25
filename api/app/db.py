"""Modelo de datos. No hay ninguna columna para el cuerpo del correo (RNF02)."""
from collections.abc import Iterator
from datetime import UTC, datetime
from functools import lru_cache

from sqlalchemy import JSON, Boolean, DateTime, ForeignKey, Integer, LargeBinary, String, TypeDecorator, UniqueConstraint, create_engine, event
from sqlalchemy.orm import DeclarativeBase, Mapped, Session, mapped_column, relationship

from .config import ajustes


def ahora() -> datetime:
    return datetime.now(UTC)


class Fecha(TypeDecorator):
    """Siempre en UTC y con zona, también en SQLite."""
    impl = DateTime(timezone=True)
    cache_ok = True

    def process_bind_param(self, v, dialect):
        if v is None:
            return None
        return (v if v.tzinfo else v.replace(tzinfo=UTC)).astimezone(UTC)

    def process_result_value(self, v, dialect):
        if v is None:
            return None
        return v.replace(tzinfo=UTC) if v.tzinfo is None else v.astimezone(UTC)


class Base(DeclarativeBase):
    type_annotation_map = {datetime: Fecha}


class Run(Base):
    __tablename__ = "runs"
    id: Mapped[str] = mapped_column(String(36), primary_key=True)
    account: Mapped[str] = mapped_column(String(60), index=True)
    mode: Mapped[str] = mapped_column(String(12))
    started_at: Mapped[datetime]
    finished_at: Mapped[datetime | None]
    total: Mapped[int] = mapped_column(default=0)
    skipped: Mapped[int] = mapped_column(default=0)
    sensitive: Mapped[int] = mapped_column(default=0)
    errors: Mapped[int] = mapped_column(default=0)
    undo_requested_at: Mapped[datetime | None]
    undone_at: Mapped[datetime | None]


class Thread(Base):
    __tablename__ = "threads"
    __table_args__ = (UniqueConstraint("account", "hash"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    account: Mapped[str] = mapped_column(String(60))
    hash: Mapped[str] = mapped_column(String(64))
    gmail_ref: Mapped[str | None] = mapped_column(String(40))
    domain: Mapped[str] = mapped_column(String(253), default="")
    last_message_at: Mapped[datetime]
    status: Mapped[str] = mapped_column(String(12), default="nuevo")


class Decision(Base):
    __tablename__ = "decisions"
    __table_args__ = (UniqueConstraint("thread_id", "last_message_at"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    thread_id: Mapped[int] = mapped_column(ForeignKey("threads.id", ondelete="CASCADE"))
    run_id: Mapped[str] = mapped_column(ForeignKey("runs.id", ondelete="CASCADE"), index=True)
    last_message_at: Mapped[datetime]
    category: Mapped[str] = mapped_column(String(40), index=True)
    priority: Mapped[str] = mapped_column(String(8))
    source: Mapped[str] = mapped_column(String(12))
    reason: Mapped[str] = mapped_column(String(160), default="")
    sentiment: Mapped[str | None] = mapped_column(String(10))
    created_at: Mapped[datetime] = mapped_column(default=ahora, index=True)
    reviewed_at: Mapped[datetime | None]
    thread: Mapped[Thread] = relationship()


class Action(Base):
    __tablename__ = "actions"
    __table_args__ = (UniqueConstraint("run_id", "decision_id", "type"),)
    id: Mapped[int] = mapped_column(primary_key=True)
    decision_id: Mapped[int] = mapped_column(ForeignKey("decisions.id", ondelete="CASCADE"), index=True)
    run_id: Mapped[str] = mapped_column(ForeignKey("runs.id", ondelete="CASCADE"))
    type: Mapped[str] = mapped_column(String(10))
    applied: Mapped[bool] = mapped_column(Boolean, default=False)
    undone: Mapped[bool] = mapped_column(Boolean, default=False)


class Correction(Base):
    __tablename__ = "corrections"
    id: Mapped[int] = mapped_column(primary_key=True)
    decision_id: Mapped[int] = mapped_column(ForeignKey("decisions.id", ondelete="CASCADE"), index=True)
    previous: Mapped[str] = mapped_column(String(40))
    correct: Mapped[str] = mapped_column(String(40))
    created_at: Mapped[datetime] = mapped_column(default=ahora)
    applied_at: Mapped[datetime | None]
    decision: Mapped[Decision] = relationship()


class Rule(Base):
    __tablename__ = "rules"
    id: Mapped[int] = mapped_column(primary_key=True)
    account: Mapped[str] = mapped_column(String(60), index=True)
    domain: Mapped[str] = mapped_column(String(253), default="")
    subject_contains: Mapped[str] = mapped_column(String(120), default="")
    category: Mapped[str] = mapped_column(String(40))
    active: Mapped[bool] = mapped_column(Boolean, default=False)
    origin: Mapped[str] = mapped_column(String(12), default="manual")
    created_at: Mapped[datetime] = mapped_column(default=ahora)


class Pending(Base):
    __tablename__ = "pending"
    id: Mapped[int] = mapped_column(primary_key=True)
    thread_id: Mapped[int] = mapped_column(ForeignKey("threads.id", ondelete="CASCADE"), unique=True)
    attempts: Mapped[int] = mapped_column(Integer, default=0)
    next_attempt_at: Mapped[datetime]
    ready: Mapped[bool] = mapped_column(Boolean, default=False)
    last_error: Mapped[str] = mapped_column(String(120), default="")
    thread: Mapped[Thread] = relationship()


class ModelState(Base):
    __tablename__ = "model_state"
    account: Mapped[str] = mapped_column(String(60), primary_key=True)
    weights: Mapped[bytes] = mapped_column(LargeBinary)
    examples: Mapped[int] = mapped_column(default=0)


class Embedding(Base):
    """El vector se guarda; el texto del que salió, no."""
    __tablename__ = "embeddings"
    thread_id: Mapped[int] = mapped_column(ForeignKey("threads.id", ondelete="CASCADE"), primary_key=True)
    embedder: Mapped[str] = mapped_column(String(40))
    vector: Mapped[list] = mapped_column(JSON)


class LlmCall(Base):
    """Cada llamada a un proveedor: cuánto tardó y si respondió. Sin texto."""
    __tablename__ = "llm_calls"
    id: Mapped[int] = mapped_column(primary_key=True)
    account: Mapped[str] = mapped_column(String(60))
    provider: Mapped[str] = mapped_column(String(20))
    model: Mapped[str] = mapped_column(String(60), default="")
    items: Mapped[int] = mapped_column(default=0)
    ok: Mapped[bool] = mapped_column(Boolean)
    ms: Mapped[int]
    error: Mapped[str] = mapped_column(String(80), default="")
    created_at: Mapped[datetime] = mapped_column(default=ahora, index=True)


class Funnel(Base):
    """Cuántas postulaciones hay en cada estado. Las empresas y los cargos se quedan en la hoja."""
    __tablename__ = "funnel"
    account: Mapped[str] = mapped_column(String(60), primary_key=True)
    status: Mapped[str] = mapped_column(String(20), primary_key=True)
    total: Mapped[int] = mapped_column(default=0)
    updated_at: Mapped[datetime] = mapped_column(default=ahora)


class AccountCategories(Base):
    """Las categorías de una cuenta, tal como están en su hoja."""
    __tablename__ = "account_categories"
    account: Mapped[str] = mapped_column(String(60), primary_key=True)
    version: Mapped[str] = mapped_column(String(64))
    data: Mapped[list] = mapped_column(JSON)
    updated_at: Mapped[datetime] = mapped_column(default=ahora)


class Account(Base):
    """Cuenta conectada desde el panel. Aquí no está su clave (ver cuentas.py)."""
    __tablename__ = "accounts"
    name: Mapped[str] = mapped_column(String(60), primary_key=True)
    salt: Mapped[str] = mapped_column(String(64))
    active: Mapped[bool] = mapped_column(Boolean, default=True)
    created_at: Mapped[datetime] = mapped_column(default=ahora)


class McpItem(Base):
    """Solo si se activa el conector MCP: fragmento ya enmascarado, con vencimiento."""
    __tablename__ = "mcp_items"
    thread_id: Mapped[int] = mapped_column(ForeignKey("threads.id", ondelete="CASCADE"), primary_key=True)
    run_id: Mapped[str] = mapped_column(ForeignKey("runs.id", ondelete="CASCADE"))
    last_message_at: Mapped[datetime]
    subject: Mapped[str] = mapped_column(String(200))
    snippet: Mapped[str] = mapped_column(String(600))
    active_signal: Mapped[bool] = mapped_column(Boolean, default=False)
    expires_at: Mapped[datetime]
    thread: Mapped[Thread] = relationship()


@lru_cache
def motor():
    url = ajustes().database_url
    if url.startswith("sqlite"):
        m = create_engine(url, connect_args={"check_same_thread": False, "timeout": 15})

        @event.listens_for(m, "connect")
        def _fk(con, _):
            con.execute("PRAGMA foreign_keys=ON")
        return m
    # prepare_threshold=None permite usar el pooler de Supabase.
    return create_engine(url, pool_pre_ping=True, pool_size=3, max_overflow=2, connect_args={"prepare_threshold": None})


def preparar() -> None:
    if motor().dialect.name == "sqlite":
        Base.metadata.create_all(motor())
    else:
        from .migrar import migrar
        migrar()


def sesion() -> Iterator[Session]:
    with Session(motor(), expire_on_commit=False) as s:
        yield s
