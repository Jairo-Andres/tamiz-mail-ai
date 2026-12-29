# Tamiz Mail AI

[![CI](https://github.com/Jairo-Andres/tamiz-mail-ai/actions/workflows/ci.yml/badge.svg)](https://github.com/Jairo-Andres/tamiz-mail-ai/actions/workflows/ci.yml)
[![Licencia MIT](https://img.shields.io/badge/licencia-MIT-1A7F37)](LICENSE)

Ordena tu Gmail con reglas e IA sin sacar de Google los correos sensibles. Etiqueta, archiva lo que no necesitas ver y deja en la bandeja todo lo dudoso. Nunca borra y todo se puede deshacer.

**[Abrir la demo](https://tamiz-mail-demo.onrender.com)**: usa solo correos inventados. El plan gratuito se duerme, así que la primera carga puede tardar cerca de un minuto.

**[Ver el video de 90 segundos](docs/demo.mp4)** · [English](#english)

![Resumen del panel con la capa que decidió cada correo](docs/img/resumen-claro.png)

## Qué problema resuelve

Tamiz empezó con una búsqueda de empleo, donde la respuesta de una reclutadora llega entre alertas, promociones y recibos. Separa lo que pide una acción del ruido y archiva solo lo que se puede archivar sin riesgo.

Sirve también para un correo personal, de estudio o de trabajo: cada cuenta tiene sus categorías.

- **A tu medida:** en una pestaña de tu hoja decides el nombre, la prioridad, cuándo se archiva y qué sale en el resumen.
- **Sugerencias:** analiza cientos de correos y propone categorías y reglas. Las revisas antes de aplicarlas y ninguna archiva por su cuenta.
- **Suscripciones:** muestra quién te escribe más, cuánto lees y el enlace para darte de baja.
- **Varios correos:** se conectan desde el panel con un código.

Además lleva la cuenta de tu búsqueda en una pestaña de tu hoja:

- **Postulaciones:** empresa, cargo, estado y última novedad, leídos de los correos. Si cambias un estado a mano, Tamiz no lo pisa: te sugiere el nuevo.
- **Sin respuesta:** marca lo que lleva 21 días sin novedades.
- **Recordatorios:** el resumen diario muestra a quién no has respondido y las próximas entrevistas, con un enlace para añadirlas a Google Calendar.

## Por qué no bastan los filtros de Gmail

Un filtro actúa sobre condiciones fijas. LinkedIn envía desde el mismo dominio alertas de empleo, felicitaciones y mensajes de reclutadores: archivar por dominio pierde los últimos. Tamiz usa reglas para lo evidente, interpreta el contenido del resto y propone reglas nuevas a partir de tus correcciones y de lo que la IA decide siempre igual.

## Cómo funciona

```mermaid
flowchart TD
    G[Gmail] --> S{¿Es sensible?}
    subgraph Google["Dentro de Google: Apps Script"]
        S -- Sí --> E[Etiquetar]
        S -- No --> R{¿Lo resuelve una regla?}
        R -- Sí --> E
        R -- No --> M[Enmascarar datos]
    end
    M -- "Petición firmada" --> A[API en FastAPI]
    A --> I[Gemini o Claude]
    I --> V{¿Pasa los controles?}
    V -- Sí --> E
    V -- No --> D[Por revisar, en la bandeja]
    A --> B[(PostgreSQL)]
    B --> P[Panel: revisar y corregir]
    P -- "Reglas aprobadas" --> R
```

## Tecnologías

| Parte | Con qué |
| --- | --- |
| Gmail | Google Apps Script (JavaScript) |
| API | Python · FastAPI · Pydantic · SQLAlchemy |
| IA | Claude o Gemini · scikit-learn como modelo local · conector MCP |
| Datos | PostgreSQL con pgvector en Supabase · SQLite en local y en la demo |
| Panel | React 19 · Vite · Tailwind CSS 4 |
| Calidad | pytest · Gherkin con pytest-bdd · pruebas de Node · Playwright · Ruff |
| Infraestructura | Docker · GitHub Actions · Render · plantilla para AWS (Lambda y SQS) · n8n |

## Cómo se protegen los datos

- Los correos de seguridad, bancos y salud se detectan en Google. La API solo conoce cuántos fueron.
- Los mensajes de personas con Gmail, Hotmail y similares tampoco salen, salvo que hablen de un empleo. Se cambia con `ENVIAR_PERSONALES`.
- Del resto se envían el dominio, el asunto y un fragmento, con nombres, correos, teléfonos, enlaces, direcciones y números ocultos.
- La base no guarda asuntos ni cuerpos. Guarda la categoría, el dominio, un motivo breve y el identificador del hilo.
- Cada petición lleva una firma HMAC que vence a los 5 minutos, y una escritura repetida se rechaza. Ese registro vive en memoria: vale para una sola instancia, como la de Render.
- Para sugerir categorías se envían el dominio, la cantidad y hasta tres asuntos enmascarados por remitente. No se guardan.
- La base no guarda la clave de las cuentas que conectas desde el panel.
- Las empresas, los cargos y las fechas de tus postulaciones se quedan en tu hoja. La API solo recibe cuántas hay en cada estado.
- Ante una duda, un error o una categoría inválida, el correo se queda en la bandeja.
- El código no contiene ninguna llamada para borrar correos, y una prueba lo comprueba.

**Lo que debes saber antes de usarlo:**

- Ni la detección ni el enmascarado son perfectos. En la [prueba de privacidad](docs/evaluacion.md#privacidad), 2 de 30 correos de salud o seguridad llegaron a la IA, con 2 de 34 datos sin ocultar. Escribe tus nombres en `MIS_NOMBRES`.
- Un mensaje íntimo enviado desde un correo de empresa se retiene si usa frases conocidas, como “no le cuentes a nadie”. Con otras palabras puede llegar a la IA.
- La empresa y el cargo no siempre se leen bien: en la reserva acertó 30 de 35 empresas y 26 de 35 cargos. Puedes corregirlos en la hoja.
- Google puede usar lo que envías al [nivel gratuito de Gemini](https://ai.google.dev/gemini-api/terms) para mejorar sus productos y pide no enviar datos personales. Para correo real conviene el nivel de pago.
- El conector MCP es opcional y es la única función que guarda texto: el fragmento enmascarado, durante 24 horas como máximo.

## Resultados medidos

**No son resultados con correo real.** Se midieron con 170 [correos inventados](datos/evaluacion.txt): una mitad sirvió para ajustar las reglas y la otra, la reserva, solo para medir.

| Reserva: 85 correos | Antes | Ahora |
| --- | --- | --- |
| Correos importantes archivados por una regla | 6 de 54 | 0 de 54 |
| Resueltos sin usar IA | 36 de 85 | 65 de 85 |
| Datos personales sin ocultar, en todos los correos | 11 de 32 | 0 de 32 |

La privacidad se mide aparte, con correos inventados por Claude Sonnet sin ver las reglas:

| Reserva de privacidad: 65 correos | Antes | Ahora |
| --- | --- | --- |
| Correos de salud o seguridad que llegan a la IA | 17 de 30 | 2 de 30 |
| Datos personales sin ocultar en lo que llega a la IA | 19 de 76 | 2 de 34 |
| Correos corrientes retenidos como sensibles | sin medir | 7 de 35 |

La [evaluación completa](docs/evaluacion.md) incluye la IA, el detalle por categoría y los fallos que quedan. Estas otras medidas usan los [50 correos de prueba](datos/correos_prueba.json) con los que se escribieron las primeras reglas:

| Medida | Resultado |
| --- | --- |
| Resueltos sin salir de Google | 46 de 50: 14 sensibles y 32 por reglas |
| Detenidos antes de la IA por un control | 1 de 50 |
| Aciertos de Claude Haiku en los que llegaban a la IA con las reglas anteriores | 12 de 12, con 2 enviados a revisión |
| Claude Haiku en el servicio desplegado en Render | 11 de 12; el otro fue a revisión. Lotes de 4 correos en 4 a 6 segundos |
| Modelo local, si solo decide con 75 % de confianza o más | 7 aciertos de 7 decididos, sobre 33 casos |
| Modelo local, si decide siempre | 27 de 33 |

La misma persona escribió los correos y ajustó las reglas, así que con otros el resultado puede ser menor. Las cifras del panel de la demo también son inventadas.

Gemini no se ha evaluado todavía con una clave real. Puedes medir cualquiera de los dos con `python scripts/evaluar_llm.py gemini` o `claude`.

## Empezar

La primera fase funciona sola, sin servidor ni IA:

1. Crea una hoja de Google y abre **Extensiones > Apps Script**.
2. Pega [`apps-script/dist/Tamiz.js`](apps-script/dist/Tamiz.js) y guarda.
3. Recarga la hoja y sigue el menú **Tamiz**. Empieza en simulación y no mueve nada.

La [guía de instalación](docs/instalacion.md) explica cada paso, la API, Supabase, Render, los proveedores de IA y las extensiones.

## Desarrollo

```bash
python -m venv .venv && .venv/bin/pip install -r api/requirements-dev.txt
cd panel && npm ci && npm run build && cd ..
cd api && DEMO=1 ../.venv/bin/uvicorn app.main:app --reload
```

Abre <http://localhost:8000>. Las pruebas:

```bash
node --test apps-script/pruebas/*.test.js     # reglas, enmascarado y flujo de Gmail simulado
(cd api && ../.venv/bin/pytest)               # API, firma, reintentos y escenarios en Gherkin
.venv/bin/pip install -r e2e/requirements.txt && .venv/bin/pytest e2e   # panel con Playwright
```

GitHub Actions repite las de la API en SQLite y en PostgreSQL con pgvector.

| Carpeta | Contenido |
| --- | --- |
| `apps-script/` | Lectura de Gmail, reglas, enmascarado, etiquetas y deshacer |
| `api/` | FastAPI, migraciones SQL, proveedores de IA, cola, modelo local y conector MCP |
| `panel/` | React, Vite y Tailwind |
| `infra/aws/` | Lambda, SQS, CloudWatch y alerta de presupuesto |
| `n8n/` | Flujo de alertas para importar |
| `config/` | Categorías iniciales y perfiles |
| `docs/` | [Diseño y fases](docs/diseno.md), [instalación](docs/instalacion.md) y [AWS](docs/aws.md) |

## Licencia

[MIT](LICENSE)

---

## English

**Tamiz sorts your Gmail with rules and AI while keeping sensitive emails inside Google.** It labels, archives what you don't need to see and leaves anything doubtful in the inbox. It never deletes, and everything can be undone. The interface is in Spanish.

- **Privacy first:** security, banking and health emails are detected inside Google Apps Script. For the rest, only the domain, the subject and a snippet are sent, with personal data masked.
- **Rules before AI:** clear cases are solved by rules. The API, built with FastAPI, asks Claude or Gemini only about what is left, and any invalid answer goes to manual review.
- **Job search tracking:** company, role, status and upcoming interviews are read from emails and kept in your own spreadsheet.
- **Measured with made-up emails, not real mail:** on an 85-email holdout, rules archived 0 of 54 important emails by mistake. Detection is not perfect: 2 of 30 health or security emails still reached the AI in the privacy test. Rules now solve 65 of 85 emails without AI. See the [full evaluation](docs/evaluacion.md) (in Spanish).
- **Stack:** Google Apps Script, Python, FastAPI, PostgreSQL, React, scikit-learn, MCP, Docker, GitHub Actions.

Try the [demo](https://tamiz-mail-demo.onrender.com), which only uses made-up emails. It may take about a minute to wake up.

---

Hecho por [Jairo Sierra](https://www.linkedin.com/in/jairo-andres31-analyst) · parte de su [portafolio](https://portafolio-jairo-sierra.vercel.app)
