# Evaluación

Resultado del camino completo (reglas, enmascarado, controles e IA) con los 170 [correos inventados de evaluación](../datos/evaluacion.txt). **No son resultados con correo real.** Medido el 24/12/2026 con claude (haiku), antes de ampliar las reglas el 29/12/2026: las tablas de las dos primeras secciones no se han repetido con la IA.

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

## Reglas sin IA

Medido el 29/12/2026, después de ampliar las reglas. Para ajustarlas se usaron las mitades de desarrollo, el segundo lote de privacidad y un [lote nuevo de 86 correos](../datos/ajuste_reglas.txt).

| Reserva: 85 correos | Antes | Ahora |
| --- | --- | --- |
| Resueltos sin IA | 36 | 65 |
| De esos, con la categoría correcta | 35 | 64 |
| Importantes archivados por una regla | 0 de 54 | 0 de 54 |
| Van a la IA | 49 | 20 |

- En desarrollo se resuelven 83 de 85. La distancia con la reserva muestra cuánto se ajustan las reglas a los correos ya vistos.
- Durante el ajuste, una prueba mostró el asunto de un correo de la reserva que una regla nueva archivaba por error. Se corrigió exigiendo dos señales para archivar publicidad. También se habían leído antes los primeros correos de este archivo, que incluyen algunos de la reserva.

## Privacidad

Mide qué sale de Google, con correos inventados por Claude Sonnet sin ver las reglas: [130 correos](../datos/privacidad.txt), mitad para ajustar y mitad de reserva, y un [segundo lote de 112](../datos/privacidad_ajuste.txt), más difícil, solo para ajustar. De la reserva se miraron los totales varias veces durante el ajuste, nunca los correos.

| Medida | Desarrollo | Segundo lote | Reserva |
| --- | --- | --- | --- |
| Salud detectada en Google | 15 de 15 | 22 de 28 | 14 de 15 |
| Seguridad detectada en Google | 15 de 15 | 28 de 28 | 14 de 15 |
| Salud o seguridad que llega a la IA | 0 de 30 | 0 de 56 | 2 de 30 |
| Correos corrientes tratados como sensibles | 2 de 35 | 2 de 56 | 7 de 35 |
| Datos personales sin ocultar en lo que llega a la IA | 0 de 33 | 0 de 32 | 2 de 34 |
| Datos personales sin ocultar en todos los correos | 1 de 94 | 2 de 158 | 4 de 111 |
| Detenidos por un control | 0 de 65 | 14 de 112 | 4 de 65 |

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
