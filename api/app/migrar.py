"""Aplica los .sql de migraciones/ en orden, una sola vez cada uno. Uso: python -m app.migrar"""
from pathlib import Path

from sqlalchemy import text

from .db import motor

CARPETA = Path(__file__).resolve().parents[1] / "migraciones"


def migrar() -> list[str]:
    hechas = []
    with motor().begin() as con:
        con.execute(text("select pg_advisory_xact_lock(727272)"))
        con.execute(text("create table if not exists tamiz_migraciones (nombre text primary key, aplicada timestamptz not null default now())"))
        con.execute(text("alter table tamiz_migraciones enable row level security"))
        ya = {f[0] for f in con.execute(text("select nombre from tamiz_migraciones"))}
        for archivo in sorted(CARPETA.glob("*.sql")):
            if archivo.name in ya:
                continue
            con.exec_driver_sql(archivo.read_text("utf-8"))
            con.execute(text("insert into tamiz_migraciones (nombre) values (:n)"), {"n": archivo.name})
            hechas.append(archivo.name)
    return hechas


if __name__ == "__main__":
    print("Aplicadas:", migrar() or "ninguna, ya estaba al día")
