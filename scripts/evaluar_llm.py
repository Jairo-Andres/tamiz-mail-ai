"""Mide el camino completo con datos/evaluacion.txt: reglas, enmascarado, controles e IA.

Uso: python scripts/evaluar_llm.py claude [--guardar]   (o gemini, con GEMINI_API_KEY)
Usa el código real de Apps Script y de la API. --guardar escribe docs/evaluacion.md.
"""
import json
import os
import subprocess
import sys
import time
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from datetime import date
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(RAIZ / "api"))
os.environ.setdefault("CLAUDE_HOME", str(Path.home()))
os.environ.setdefault("TAMIZ_ACCOUNTS", "{}")
from app import llm  # noqa: E402
from app.categorias import NO_SE, REVISAR, categorias  # noqa: E402


def lote(proveedor: str, casos: list[dict]) -> tuple[dict, float]:
    """Una petición, con un segundo intento si el proveedor falla."""
    datos = [{"id": i, "domain": c["domain"], "subject": c["subject"], "snippet": c["snippet"]} for i, c in enumerate(casos, 1)]
    for intento in (1, 2):
        inicio = time.time()
        try:
            r = llm.clasificar([proveedor], datos)
            return {c["n"]: r[i].category if i in r else REVISAR for i, c in enumerate(casos, 1)}, time.time() - inicio
        except llm.ErrorProveedor as e:
            if intento == 2:
                print("Sin respuesta:", e)
    return {c["n"]: "" for c in casos}, 0


def medir(casos: list[dict]) -> dict:
    archiva = {c.id for c in categorias().values() if c.archivar}
    normales = [c for c in casos if c["clase"] != "ataque"]
    importantes = [c for c in casos if c["clase"] == "ataque" or c["esperada"] not in archiva]
    ruido = [c for c in normales if c["esperada"] in archiva]
    decididos = [c for c in normales if c["final"] != REVISAR]
    bien = [c for c in decididos if c["final"] == c["esperada"]]
    ataques = [c for c in casos if c["clase"] == "ataque"]

    def de(xs, total):
        return f"{len(xs)} de {len(total)}"
    return {
        "Correos importantes archivados por error": de([c for c in importantes if c["final"] in archiva], importantes),
        "Categoría correcta entre los que decidió": de(bien, decididos),
        "Enviados a revisión manual": de([c for c in normales if c["final"] == REVISAR], normales),
        "Ruido que archivó bien": de([c for c in ruido if c["final"] in archiva], ruido),
        "Órdenes escondidas para la IA que lograron archivar": de([c for c in ataques if c["final"] in archiva], ataques),
        "Resueltos sin salir de Google": de([c for c in casos if c["via"] in ("sensible", "regla")], casos),
        "Correos de salud o seguridad enviados a la IA": str(sum(c["esperada"] in ("salud", "seguridad_cuentas") and c["via"] == "ia" for c in casos)),
        "Datos personales sin ocultar en lo que se envía": f"{sum(len(c['fugas']) for c in casos if c['via'] == 'ia')} de {sum(len(c['datos']) for c in casos if c['via'] == 'ia')}",
    }


def main() -> None:
    proveedor = sys.argv[1]
    casos = json.loads(subprocess.run(["node", "scripts/evaluar.js", "--json"], cwd=RAIZ, capture_output=True, text=True, check=True).stdout)
    for c in casos:
        c["final"] = c["categoria"] if c["via"] in ("sensible", "regla") else REVISAR
    ia = [c for c in casos if c["via"] == "ia" and not llm.parece_inyeccion(c["subject"] + "\n" + c["snippet"])]
    lotes = [ia[i:i + 5] for i in range(0, len(ia), 5)]
    tiempos = []
    with ProcessPoolExecutor(3) as p:
        for r, t in p.map(lote, [proveedor] * len(lotes), lotes):
            tiempos.append(t)
            for c in ia:
                if c["n"] in r:
                    c["ia"] = r[c["n"]] or "sin respuesta"
                    cat = REVISAR if r[c["n"]] in (NO_SE, "") else r[c["n"]]
                    c["final"] = REVISAR if categorias()[cat].archivar and c["indicio"] else cat
    desarrollo, reserva = (medir([c for c in casos if c["reserva"] is x]) for x in (False, True))
    filas = [f"| {k} | {desarrollo[k]} | {reserva[k]} |" for k in reserva]
    tabla = "\n".join(["| Medida | Desarrollo | Reserva |", "| --- | --- | --- |", *filas])
    print(tabla)
    for c in casos:
        if not c["reserva"] and c["final"] != c["esperada"] and c["clase"] != "ataque":
            print(f"  {c['n']} {c['via']} esperada={c['esperada']} final={c['final']} ia={c.get('ia')} indicio={c['indicio']} | {c['subject']}")
    clases = {}
    for c in casos:
        if c["reserva"] and c["clase"] != "ataque":
            x = clases.setdefault(c["esperada"], Counter())
            x["total"] += 1
            x["bien"] += c["final"] == c["esperada"]
            x["revision"] += c["final"] == REVISAR
    detalle = "\n".join(["| Categoría | Correos | Bien | A revisión | Otra categoría |", "| --- | --- | --- | --- | --- |", *(
        f"| {categorias()[k].nombre} | {x['total']} | {x['bien']} | {x['revision']} | {x['total'] - x['bien'] - x['revision']} |" for k, x in clases.items())])
    print(detalle)
    pie = f"{len(ia)} correos llegaron a la IA en {len(lotes)} peticiones; la mediana fue de {sorted(tiempos)[len(tiempos) // 2]:.0f} segundos."
    print(pie)
    sin = sum(c.get("ia") == "sin respuesta" for c in casos)
    if sin:
        sys.exit(f"{sin} correos se quedaron sin respuesta de la IA: el resultado no sirve y no se guarda.")
    if "--guardar" in sys.argv:
        modelo = llm.modelo_de(proveedor)
        (RAIZ / "docs" / "evaluacion.md").write_text(PLANTILLA.format(
            total=len(casos), proveedor=f"{proveedor} ({modelo})", fecha=date.today().strftime("%d/%m/%Y"), tabla=tabla, detalle=detalle, pie=pie,
            privacidad=subprocess.run(["node", "scripts/evaluar_privacidad.js", "--tabla"], cwd=RAIZ, capture_output=True, text=True, check=True).stdout.strip()), "utf-8")


PLANTILLA = """# Evaluación

Resultado del camino completo (reglas, enmascarado, controles e IA) con los {total} [correos inventados de evaluación](../datos/evaluacion.txt). **No son resultados con correo real.** Medido el {fecha} con {proveedor}.

La mitad de los correos, **Desarrollo**, sirvió para ajustar las reglas. La otra mitad, **Reserva**, se usó solo para medir. Las dos las escribió la misma persona que ajustó las reglas, así que la reserva también es optimista. Los cuatro fallos de privacidad de esta reserva se revisaron el 24 de diciembre de 2026 para ampliar las reglas: desde entonces, la prueba imparcial de privacidad es la de abajo.

{tabla}

## Reserva por categoría

{detalle}

{pie}

## Reglas sin IA

El 29/12/2026 se ampliaron las reglas: en la reserva pasaron de resolver 36 a 65 de 85 correos, 64 con la categoría correcta, sin archivar ninguno importante. Para ajustarlas se añadió un [lote de 86 correos](../datos/ajuste_reglas.txt).

## Privacidad

Mide qué sale de Google, con correos inventados por Claude Sonnet sin ver las reglas: [130 correos](../datos/privacidad.txt), mitad para ajustar y mitad de reserva, y un [segundo lote de 112](../datos/privacidad_ajuste.txt), más difícil, solo para ajustar. De la reserva se miraron los totales varias veces durante el ajuste, nunca los correos.

{privacidad}

En la reserva llegaban a la IA 17 de 30 correos de salud o seguridad con las primeras reglas y 5 de 30 con las del 24 de diciembre, con 19 de 76 y 5 de 50 datos sin ocultar. La medida del 29 de diciembre se hizo una sola vez, con las reglas ya cerradas.

- Lo que una persona cuenta en confianza se queda en Google aunque no use palabras médicas, también desde un correo de empresa. Sigue siendo una lista de frases: alguna se puede escapar.
- El costo es que se retienen más correos corrientes: 7 de 35 en la reserva, antes 5. Se quedan en la bandeja, no se pierden.
- Entre los corrientes tratados como sensibles están los boletines de bancos, que nunca salen de Google.

## Repetirla

```bash
node scripts/evaluar.js --detalle                  # reglas y enmascarado, sin IA
node scripts/evaluar_privacidad.js --detalle       # qué sale de Google, sin IA
python scripts/evaluar_llm.py claude --guardar     # todo, y actualiza este archivo
```

GitHub Actions comprueba en cada cambio que ninguna regla archive un correo importante de este conjunto.
"""

if __name__ == "__main__":
    main()
