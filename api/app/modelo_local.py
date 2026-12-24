"""Modelo local con scikit-learn. Aprende de las correcciones y descarta el texto.

Se guardan solo los pesos. Se cargan con allow_pickle=False para que un dato
alterado en la base no pueda ejecutar código.
"""
import io
import json

import numpy as np
from sklearn.feature_extraction.text import HashingVectorizer
from sklearn.linear_model import SGDClassifier
from sqlalchemy.orm import Session

from .categorias import para_ia
from .config import ajustes
from .db import ModelState

VECTOR = HashingVectorizer(n_features=2**13, ngram_range=(1, 2), alternate_sign=False, strip_accents="unicode", lowercase=True)


def _texto(dominio: str, asunto: str, fragmento: str) -> str:
    return f"dominio_{dominio.replace('.', '_')} {asunto} {asunto} {fragmento}"


def _nuevo() -> SGDClassifier:
    return SGDClassifier(loss="log_loss", alpha=2e-4, random_state=7)


def entrenar_base() -> SGDClassifier:
    datos = json.loads((ajustes().datos / "entrenamiento.json").read_text("utf-8"))
    m = _nuevo()
    clases = np.array(sorted(c.id for c in para_ia()))
    x = VECTOR.transform([_texto(d["domain"], d["subject"], d["snippet"]) for d in datos])
    y = np.array([d["category"] for d in datos])
    orden = np.random.default_rng(7)
    for _ in range(12):
        p = orden.permutation(len(y))
        m.partial_fit(x[p], y[p], classes=clases)
    return m


def _guardar(m: SGDClassifier) -> bytes:
    b = io.BytesIO()
    np.savez_compressed(b, coef=m.coef_.astype("float32"), intercept=m.intercept_, classes=m.classes_.astype("U40"), t=np.array([m.t_]))
    return b.getvalue()


def _cargar(datos: bytes) -> SGDClassifier:
    z = np.load(io.BytesIO(datos), allow_pickle=False)
    m = _nuevo()
    clases = z["classes"]
    m.partial_fit(VECTOR.transform([""]), clases[:1], classes=clases)
    m.coef_, m.intercept_, m.t_ = z["coef"].astype("float64"), z["intercept"], float(z["t"][0])
    return m


def _modelo(s: Session, cuenta: str) -> tuple[SGDClassifier, ModelState | None]:
    estado = s.get(ModelState, cuenta)
    return (_cargar(estado.weights) if estado else entrenar_base()), estado


def predecir(s: Session, cuenta: str, items: list[tuple[str, str, str]]) -> list[tuple[str, float]]:
    m, _ = _modelo(s, cuenta)
    p = m.predict_proba(VECTOR.transform([_texto(*i) for i in items]))
    return [(str(m.classes_[f.argmax()]), float(f.max())) for f in p]


def aprender(s: Session, cuenta: str, dominio: str, asunto: str, fragmento: str, categoria: str) -> int:
    m, estado = _modelo(s, cuenta)
    x = VECTOR.transform([_texto(dominio, asunto, fragmento)])
    for _ in range(5):
        m.partial_fit(x, [categoria])
    if not estado:
        estado = ModelState(account=cuenta, weights=b"", examples=0)
        s.add(estado)
    estado.weights, estado.examples = _guardar(m), estado.examples + 1
    s.commit()
    return estado.examples
