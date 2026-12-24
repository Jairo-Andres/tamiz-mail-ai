"""Búsqueda de hilos parecidos (RAG). Guarda vectores y devuelve referencias, no texto."""
import hashlib
import math
import re
import unicodedata

from sqlalchemy import select, text
from sqlalchemy.orm import Session

from .config import ajustes
from .db import Embedding, Thread

DIM = 768


def _local(texto: str) -> list[float]:
    """Vector léxico por hash: sin servicios externos ni costo."""
    t = unicodedata.normalize("NFD", texto.lower())
    palabras = re.findall(r"[a-z0-9]{3,}", "".join(c for c in t if not unicodedata.combining(c)))
    v = [0.0] * DIM
    for p in palabras:
        for parte, peso in [(p, 1.0)] + [(p[i:i + 4], 0.3) for i in range(len(p) - 3)]:
            h = int.from_bytes(hashlib.blake2b(parte.encode(), digest_size=8).digest())
            v[h % DIM] += peso if h >> 63 else -peso
    return v


def _gemini(texto: str, tarea: str) -> list[float]:
    from .llm.gemini import llamar
    d = llamar("gemini-embedding-001", "embedContent", {
        "taskType": tarea, "outputDimensionality": DIM, "content": {"parts": [{"text": texto}]}})
    return d["embedding"]["values"]


def vectorizar(texto: str, tarea: str) -> list[float]:
    v = _gemini(texto, tarea) if ajustes().embedder == "gemini" else _local(texto)
    norma = math.sqrt(sum(x * x for x in v))
    return [x / norma for x in v] if norma else v


def _literal(v: list[float]) -> str:
    return "[" + ",".join(f"{x:.6f}" for x in v) + "]"


def indexar(s: Session, hilo_id: int, texto: str) -> None:
    v = vectorizar(texto, "RETRIEVAL_DOCUMENT")
    if not any(v):
        return
    if s.bind.dialect.name == "postgresql":
        s.execute(text("insert into embeddings (thread_id, embedder, vector) values (:t, :e, cast(:v as vector)) "
                       "on conflict (thread_id) do update set embedder = excluded.embedder, vector = excluded.vector"),
                  {"t": hilo_id, "e": ajustes().embedder, "v": _literal(v)})
    else:
        s.merge(Embedding(thread_id=hilo_id, embedder=ajustes().embedder, vector=v))
    s.commit()


def buscar(s: Session, cuenta: str, texto: str, limite: int) -> list[dict]:
    v = vectorizar(texto, "RETRIEVAL_QUERY")
    if s.bind.dialect.name == "postgresql":
        filas = s.execute(text(
            "select t.hash, 1 - (e.vector <=> cast(:v as vector)) as parecido from embeddings e join threads t on t.id = e.thread_id "
            "where t.account = :a and e.embedder = :e order by e.vector <=> cast(:v as vector) limit :n"),
            {"v": _literal(v), "a": cuenta, "e": ajustes().embedder, "n": limite}).all()
    else:
        todos = s.execute(select(Thread.hash, Embedding.vector).join(Embedding, Embedding.thread_id == Thread.id)
                          .where(Thread.account == cuenta, Embedding.embedder == ajustes().embedder)).all()
        filas = sorted(((h, sum(a * b for a, b in zip(v, w, strict=True))) for h, w in todos), key=lambda f: -f[1])[:limite]
    return [{"thread_hash": h, "score": round(float(p), 4)} for h, p in filas if p > 0.05]
