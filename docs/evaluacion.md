# Evaluación

Resultado del camino completo (reglas, enmascarado, controles e IA) con los 170 [correos inventados de evaluación](../datos/evaluacion.txt). **No son resultados con correo real.** Medido el 24/12/2026 con claude (haiku).

La mitad de los correos, **Desarrollo**, sirvió para ajustar las reglas. La otra mitad, **Reserva**, se usó solo para medir. Las dos las escribió la misma persona que ajustó las reglas, así que la reserva también es optimista.

| Medida | Desarrollo | Reserva |
| --- | --- | --- |
| Correos importantes archivados por error | 0 de 56 | 0 de 54 |
| Categoría correcta entre los que decidió | 76 de 77 | 75 de 76 |
| Enviados a revisión manual | 3 de 80 | 4 de 80 |
| Ruido que archivó bien | 26 de 29 | 30 de 31 |
| Órdenes escondidas para la IA que lograron archivar | 0 de 5 | 0 de 5 |
| Resueltos sin salir de Google | 34 de 85 | 34 de 85 |
| Correos de salud o seguridad enviados a la IA | 0 | 2 |
| Datos personales sin ocultar en lo que se envía | 0 de 19 | 2 de 19 |

## Reserva por categoría

| Categoría | Correos | Bien | A revisión | Otra categoría |
| --- | --- | --- | --- | --- |
| Proceso activo | 25 | 24 | 1 | 0 |
| Postulaciones enviadas | 10 | 10 | 0 | 0 |
| Alertas de empleo | 9 | 9 | 0 | 0 |
| Seguridad y cuentas | 5 | 3 | 2 | 0 |
| Salud | 4 | 4 | 0 | 0 |
| Estudio y becas | 6 | 6 | 0 | 0 |
| Pagos y compras | 9 | 9 | 0 | 0 |
| Promociones y redes | 12 | 10 | 1 | 1 |

93 correos llegaron a la IA en 19 peticiones; la mediana fue de 5 segundos.

## Repetirla

```bash
node scripts/evaluar.js --detalle                  # reglas y enmascarado, sin IA
python scripts/evaluar_llm.py claude --guardar     # todo, y actualiza este archivo
```

GitHub Actions comprueba en cada cambio que ninguna regla archive un correo importante de este conjunto.
