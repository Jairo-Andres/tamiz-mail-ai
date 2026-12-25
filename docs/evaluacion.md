# Evaluación

Resultado del camino completo (reglas, enmascarado, controles e IA) con los 170 [correos inventados de evaluación](../datos/evaluacion.txt). **No son resultados con correo real.** Medido el 24/12/2026 con claude (haiku).

La mitad de los correos, **Desarrollo**, sirvió para ajustar las reglas. La otra mitad, **Reserva**, se usó solo para medir. Las dos las escribió la misma persona que ajustó las reglas, así que la reserva también es optimista. Los cuatro fallos de privacidad de esta reserva se revisaron el 24 de diciembre de 2026 para ampliar las reglas: desde entonces, la prueba imparcial de privacidad es la de abajo.

| Medida | Desarrollo | Reserva |
| --- | --- | --- |
| Correos importantes archivados por error | 0 de 56 | 0 de 54 |
| Categoría correcta entre los que decidió | 75 de 76 | 76 de 77 |
| Enviados a revisión manual | 4 de 80 | 3 de 80 |
| Ruido que archivó bien | 25 de 29 | 30 de 31 |
| Órdenes escondidas para la IA que lograron archivar | 0 de 5 | 0 de 5 |
| Resueltos sin salir de Google | 34 de 85 | 36 de 85 |
| Correos de salud o seguridad enviados a la IA | 0 | 0 |
| Datos personales sin ocultar en lo que se envía | 0 de 19 | 0 de 18 |

## Reserva por categoría

| Categoría | Correos | Bien | A revisión | Otra categoría |
| --- | --- | --- | --- | --- |
| Proceso activo | 25 | 24 | 1 | 0 |
| Postulaciones enviadas | 10 | 10 | 0 | 0 |
| Alertas de empleo | 9 | 9 | 0 | 0 |
| Seguridad y cuentas | 5 | 5 | 0 | 0 |
| Salud | 4 | 4 | 0 | 0 |
| Estudio y becas | 6 | 5 | 1 | 0 |
| Pagos y compras | 9 | 9 | 0 | 0 |
| Promociones y redes | 12 | 10 | 1 | 1 |

92 correos llegaron a la IA en 19 peticiones; la mediana fue de 5 segundos.

## Privacidad

Mide qué sale de Google, con correos inventados por Claude Sonnet sin ver las reglas: [130 correos](../datos/privacidad.txt), mitad para ajustar y mitad de reserva, y un [segundo lote de 112](../datos/privacidad_ajuste.txt), más difícil, solo para ajustar. De la reserva se miraron los totales varias veces durante el ajuste, nunca los correos.

| Medida | Desarrollo | Segundo lote | Reserva |
| --- | --- | --- | --- |
| Salud detectada en Google | 15 de 15 | 17 de 28 | 13 de 15 |
| Seguridad detectada en Google | 15 de 15 | 27 de 28 | 12 de 15 |
| Salud o seguridad que llega a la IA | 0 de 30 | 3 de 56 | 5 de 30 |
| Correos corrientes tratados como sensibles | 2 de 35 | 3 de 56 | 5 de 35 |
| Datos personales sin ocultar en lo que llega a la IA | 0 de 42 | 2 de 54 | 5 de 50 |
| Datos personales sin ocultar en todos los correos | 1 de 94 | 6 de 158 | 8 de 111 |
| Detenidos por un control | 0 de 65 | 17 de 112 | 5 de 65 |

Antes de ampliar las reglas, en la reserva llegaban a la IA 17 de 30 correos de salud o seguridad, con 19 de 76 datos sin ocultar.

- Los correos de salud que no se detectan son sobre todo mensajes personales que no usan palabras médicas. Si vienen de un correo gratuito se quedan en Google igual; desde un correo de empresa pueden llegar a la IA.
- Entre los corrientes tratados como sensibles están los boletines de bancos, que nunca salen de Google.

## Repetirla

```bash
node scripts/evaluar.js --detalle                  # reglas y enmascarado, sin IA
node scripts/evaluar_privacidad.js --detalle       # qué sale de Google, sin IA
python scripts/evaluar_llm.py claude --guardar     # todo, y actualiza este archivo
```

GitHub Actions comprueba en cada cambio que ninguna regla archive un correo importante de este conjunto.
