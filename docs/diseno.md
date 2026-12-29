# Tamiz Mail AI: diseño y fases

23 dic 2026

Clasifica tu correo sin exponer tus datos sensibles. Repositorio: `tamiz-mail-ai`.

## Resumen y alcance

Un sistema que clasifica y ordena el correo de Gmail, protege los datos sensibles y nunca borra nada por su cuenta. Cumple dos fines: limpiar una bandeja real y mostrar en el portafolio una automatización de punta a punta.

**Estado (24 dic 2026):** fases 0 a 3 y 5 programadas y probadas con datos inventados; simulación hecha con correo real. Falta usar el modo real y desplegar la fase 4. n8n queda aplazado.

### Objetivos

- Ordenar el correo acumulado y el que va llegando.
- No archivar por error ningún correo importante.
- Funcionar a diario con servicios gratuitos.
- Poder desplegarse en AWS cambiando solo la cola, el cómputo y los registros.

### Alcance

| Versión 1 (fases 0 a 3) | Después (fases 4 y 5) |
| --- | --- |
| Reglas y clasificación con LLM | Modelo local con scikit-learn |
| Enmascarado de datos sensibles | Despliegue en AWS |
| Etiquetar y archivar | Alertas con n8n |
| Simulación y deshacer | Búsqueda de historial (RAG) y borradores |
| Revisión manual, correcciones y panel | Adjuntos PDF y análisis de sentimiento |

## Requisitos

### Funcionales

| ID | El sistema debe | Fase |
| --- | --- | --- |
| RF01 | Leer hilos de Gmail por lotes y recordar por dónde va | 1 |
| RF02 | Detectar correos sensibles y clasificarlos sin sacarlos de Google | 1 |
| RF03 | Enmascarar datos antes de enviar cualquier texto | 1 |
| RF04 | Clasificar con reglas configurables | 1 |
| RF05 | Simular: mostrar qué haría sin mover nada | 1 |
| RF06 | Etiquetar y archivar según la categoría | 1 |
| RF07 | Deshacer una ejecución completa | 1 |
| RF08 | Clasificar con LLM lo que las reglas no resuelven | 2 |
| RF09 | Devolver categoría, prioridad y motivo breve en JSON | 2 |
| RF10 | No procesar dos veces un hilo sin mensajes nuevos | 2 |
| RF11 | Reintentar cuando falle un servicio o se agote una cuota | 2 |
| RF12 | Mandar a revisión manual los casos dudosos | 3 |
| RF13 | Guardar correcciones y proponer reglas nuevas | 3 |
| RF14 | Mostrar métricas en un panel | 3 |
| RF15 | Enviar un resumen diario con lo importante y los errores | 3 |
| RF16 | Funcionar en varias cuentas de Gmail, cada una con su configuración | 1 |
| RF17 | Permitir Gemini por API o Claude con la suscripción | 2 |

### No funcionales

| ID | Condición |
| --- | --- |
| RNF01 | Nunca borrar correos |
| RNF02 | No guardar el cuerpo de los correos fuera de Gmail |
| RNF03 | Claves fuera del repositorio |
| RNF04 | Toda acción queda registrada |
| RNF05 | Si hay duda, el correo se queda en la bandeja |
| RNF06 | La demo pública usa solo correos inventados |

## Arquitectura y stack

Apps Script marca el ritmo: lee, protege, pide una decisión a la API y aplica las etiquetas. Así no hace falta un proceso en segundo plano en el servidor.

1. Un activador ejecuta Apps Script y toma un lote de hilos.
2. Las reglas sensibles y las reglas conocidas resuelven lo que puedan, sin salir de Google.
3. Lo que queda se enmascara y se envía a la API con una firma.
4. La API valida, consulta el LLM y guarda la decisión.
5. Apps Script recibe la respuesta y etiqueta, archiva o deja para revisión.

### Tecnologías

| Pieza | Uso diario (gratis) | Versión AWS | Por qué |
| --- | --- | --- | --- |
| Lectura y acciones | Apps Script | Igual | Corre en Google y no requiere PC |
| API | Python, FastAPI y Docker en Render | Lambda con imagen de contenedor | Buen soporte para IA |
| Cola de reintentos | Tabla en PostgreSQL | SQS | Sin servicios extra al inicio |
| Base de datos | PostgreSQL en Supabase | Igual | Admite pgvector más adelante |
| IA | Gemini (API) o Claude (claude -p con token propio) | Igual | Gemini tiene plan gratuito; Claude usa la suscripción |
| Panel | React y Tailwind | Igual | Ya se conocen |
| Registros | Logs de Render | CloudWatch | Seguimiento de fallos |
| Pruebas e integración | pytest, pytest-bdd, Playwright y GitHub Actions | Igual | Cubre BDD |
| Entorno | Editor de Apps Script y GitHub Codespaces | Igual | Se trabaja desde la tablet |

### Decisiones tomadas

| Se descartó | En su lugar | Motivo |
| --- | --- | --- |
| OAuth propio con Gmail API | Apps Script | En modo de prueba la autorización [vence a los 7 días](https://support.google.com/cloud/answer/15549945) |
| Redis y Celery | Tabla en PostgreSQL | El plan gratuito de Render no incluye procesos en segundo plano |
| PostgreSQL gratuito de Render | Supabase | El de Render [expira a los 30 días](https://render.com/docs/free) |
| MongoDB | PostgreSQL | Los datos son relacionales |
| n8n en la versión 1 | Alertas desde Apps Script | No se identificó un alojamiento gratuito confiable |
| DistilBERT | scikit-learn | Es más liviano |
| Kubernetes y Appium | Nada | El proyecto no los necesita |

## Clasificación, datos y API

### Categorías

| Categoría | Ejemplos | Acción | Prioridad |
| --- | --- | --- | --- |
| Proceso activo | Entrevistas, pruebas técnicas, respuestas de empresas | Etiquetar y dejar en bandeja | Alta |
| Postulaciones enviadas | Confirmaciones de solicitud enviada | Etiquetar y archivar | Baja |
| Alertas de empleo | Computrabajo, LinkedIn, Siigo | Archivar y resumir las que encajan | Media |
| Seguridad y cuentas | Google, Anthropic, códigos | Dejar en bandeja, solo por reglas | Alta |
| Salud | EPS | Dejar en bandeja, solo por reglas | Alta |
| Estudio y becas | Universidad, convocatorias de becas | Etiquetar y dejar en bandeja | Alta |
| Pagos y compras | Facturas y recibos | Etiquetar y dejar en bandeja | Media |
| Promociones y redes | Platzi, reacciones de LinkedIn | Etiquetar y archivar | Baja |
| Por revisar | Casos dudosos | Dejar en bandeja | Media |

Las categorías van en un archivo de configuración. La demo puede usar otras: soporte, facturación, ventas, spam y urgente.

Casos de prueba tomados de la bandeja: LinkedIn envía alertas, confirmaciones y reacciones, así que el remitente no basta. El aviso de Computrabajo “¿La empresa se comunicó contigo?” es automático y no cuenta como proceso activo. El resumen de alertas descarta las ofertas de practicante.

### Varias cuentas y remitentes protegidos

El sistema sirve para varias cuentas de Gmail con el mismo código. En cada cuenta se instala el script, se autoriza y se crea su propia hoja privada de configuración. Nada de una cuenta queda escrito en el código.

- **Protegidos automáticamente:** hilos donde el usuario respondió, con estrella, o con códigos y alertas de seguridad.
- **Lista por cuenta:** direcciones o dominios que nunca se archivan, editables en la hoja.
- **Asistente inicial:** antes de mover nada, muestra los remitentes más frecuentes para marcar cuáles proteger.
- **Separación:** cada cuenta tiene su propia clave ante la API, y sus datos y métricas se distinguen en la base y en el panel.
- **Cuotas:** las de Apps Script van por usuario; la de Gemini se comparte entre las cuentas que usen la misma clave.

### Proveedor de IA

Hay dos formas de usar IA, y cada cuenta elige. Las dos reciben el mismo texto enmascarado y devuelven la misma estructura.

- **Gemini por API (automático):** clasifica en cada ejecución, con plan gratuito.
- **Claude con la suscripción (automático):** la API en Render ejecuta `claude -p` con un `CLAUDE_CODE_OAUTH_TOKEN` propio, creado con `claude setup-token` y [válido por un año](https://code.claude.com/docs/en/authentication). Consume los límites del plan y no usa API key.
- **Solo uso personal:** vale para las cuentas de Gmail del autor. Si el sistema se ofrece a otras personas, [se usa API key](https://code.claude.com/docs/en/legal-and-compliance).
- **Seguridad:** el token va como secreto y Claude corre sin herramientas, porque los correos pueden traer instrucciones maliciosas.
- **Alternativa posterior, conector MCP:** Claude se conecta a la API como [conector personalizado](https://support.claude.com/en/articles/11175166) y pide los pendientes. Exige guardar temporalmente el fragmento enmascarado hasta clasificarlo, así que habría que ajustar RNF02.
- **Privacidad:** antes de usar Claude con correos reales, desactivar el uso de conversaciones para mejorar el modelo.

### Orden de decisión

1. Regla sensible: se resuelve en Apps Script.
2. Regla conocida o corrección previa: se aplica directamente.
3. Modelo local, cuando exista: decide con 75 % o más.
4. LLM: elige una categoría de la lista o responde “no sé”.
5. Revisión manual: si responde “no sé”, contradice una regla o falla la validación.

La confianza que declara un LLM no se usa como umbral. Se mide la precisión con correos ya revisados.

### Modelo de datos

| Tabla | Campos principales |
| --- | --- |
| runs | id, inicio, fin, modo (simulación o real), total, errores |
| threads | hash del hilo, fecha del último mensaje, estado |
| decisions | id, hilo, run, categoría, prioridad, origen (regla, modelo o LLM), motivo |
| actions | id, decisión, tipo, aplicada, deshecha |
| corrections | id, decisión, categoría anterior, categoría correcta |
| rules | id, condición, categoría, activa |
| pending | id, hilo, intentos, próximo intento, último error |
| llm_calls | proveedor, modelo, duración, cantidad de correos, error; se borra a los 90 días |
| funnel | cuenta, estado, cantidad de postulaciones |
| model_state, embeddings, mcp_items | solo si se activan las extensiones |

No se guarda el cuerpo del correo. El motivo no puede copiar texto del mensaje. El panel abre cada hilo directamente en Gmail.

### API (propuesta)

| Método y ruta | Uso |
| --- | --- |
| POST /v1/classify | Recibe un lote enmascarado y devuelve decisiones |
| POST /v1/actions | Confirma qué se aplicó |
| GET /v1/review | Lista los casos por revisar |
| POST /v1/corrections | Guarda una corrección |
| GET /v1/metrics | Datos del panel |
| POST /v1/runs/{id}/undo | Marca una ejecución para deshacer |

Apps Script firma sus peticiones y el panel pide inicio de sesión.

## Privacidad y seguridad

La protección principal es enviar lo menos posible: el LLM necesita leer texto sin cifrar para clasificarlo.

En el plan gratuito de Gemini, Google [usa el contenido para mejorar sus productos](https://ai.google.dev/gemini-api/terms-archive/terms_09_25_25) y pide no enviar información sensible ni personal. Esto se consultó en una versión archivada de 2025; hay que revisar los términos vigentes antes de la fase 2.

| Riesgo | Control |
| --- | --- |
| Datos de bancos, códigos, salud o documentos | Se clasifican solo con reglas, dentro de Google |
| Datos personales en el texto | Reemplazo por marcadores como \[PERSONA\] o \[TELEFONO\] en Apps Script |
| Exceso de información | Solo dominio del remitente, asunto y un fragmento corto, sin adjuntos ni enlaces |
| El enmascarado falla | Los nombres y direcciones son difíciles de detectar; ante la duda no se envía |
| Un correo intenta dar órdenes al LLM | Salida limitada a una lista fija; el código rechaza lo demás y Claude corre sin herramientas |
| API pública | Firma en cada petición, límite de tamaño y de frecuencia |
| Claves expuestas | Propiedades del script y variables de entorno; el token de Claude da acceso a la cuenta y nunca va al repositorio |
| Panel abierto | Inicio de sesión; la demo usa datos inventados |

Para los correos reales, el plan gratuito solo se usa con todos estos controles. Si se necesitan más garantías, las opciones son un plan de pago o un modelo local.

## Fases de construcción

> Una casilla marcada significa que el código existe y pasa sus pruebas automáticas con datos inventados. Lo que depende de cuentas reales sigue abierto; está en [Pendiente de comprobar](#pendiente-de-comprobar).

Cada fase se cierra cuando cumple su condición; no se pasa a la siguiente antes.

### Fase 0: preparación

- [x] Confirmar categorías y remitentes importantes
- [x] Crear el repositorio con README inicial
- [x] Crear 50 correos inventados, incluidos casos difíciles

**Lista cuando:** cada correo de prueba tiene su categoría esperada.

### Fase 1: ordenar sin IA (solo Apps Script)

- [x] Leer los últimos 50 hilos en modo simulación
- [x] Aplicar reglas sensibles y de remitente
- [x] Configuración por cuenta y asistente de remitentes protegidos
- [x] Programar el enmascarado y sus pruebas
- [x] Etiquetar y archivar, con registro en una hoja privada
- [x] Programar deshacer
- [x] Limpiar el correo acumulado por lotes

**Lista cuando:** ejecutar dos veces no cambia nada y todo se puede deshacer.

### Fase 2: API e IA

- [x] Crear la API con FastAPI y Docker
- [x] Crear la base en Supabase y la firma de peticiones
- [x] Conectar Gemini y Claude (claude -p), con la misma estructura de salida
- [x] Probar que Claude Code funciona en el plan gratuito de Render
- [x] Añadir reintentos y control de duplicados
- [x] Automatizar pruebas en GitHub Actions

**Lista cuando:** ningún dato sensible de prueba llega al LLM y un fallo del servicio no pierde correos.

### Fase 3: revisión, panel y publicación

- [x] Cola de revisión y correcciones que generan reglas
- [x] Panel con volumen, categorías, origen de decisiones y correcciones
- [x] Resumen diario
- [x] Desplegar la demo en Render
- [x] README, diagrama y video de 90 segundos

**Lista cuando:** en una muestra revisada por el autor no hay importantes archivados y la demo funciona con datos inventados.

### Fase 4: AWS

- [ ] Poner alerta de presupuesto antes de crear recursos
- [ ] Desplegar con Lambda, SQS y CloudWatch desde un archivo de infraestructura
- [ ] Probar, guardar capturas y eliminar los recursos

**Lista cuando:** el despliegue se puede repetir desde el repositorio.

### Fase 5: extensiones

- [x] Modelo local con scikit-learn entrenado con las correcciones
- [x] Alertas en n8n, si hay alojamiento
- [x] RAG con pgvector y borradores para aprobar
- [x] Texto de adjuntos PDF y análisis de sentimiento
- [x] Conector MCP para Claude

**Lista cuando:** cada extensión tiene pruebas y no empeora la precisión.

## Pruebas y métricas

| Nivel | Qué prueba | Herramienta |
| --- | --- | --- |
| Unitarias | Reglas, enmascarado y validación | pytest; pruebas en JavaScript para Apps Script |
| Comportamiento | Escenarios en Gherkin | pytest-bdd |
| API | Firma, errores, duplicados | pytest |
| Punta a punta | Panel y correcciones | Playwright |
| Regresión del modelo | Los 50 correos inventados | pytest |

Ejemplo de escenario: dado un correo con un código de verificación, cuando se procesa un lote, entonces se etiqueta como Seguridad y no se envía a la API.

Métricas: importantes archivados por error (meta: cero), precisión por categoría, porcentaje resuelto por reglas, porcentaje enviado a revisión y errores por ejecución. Cualquier ahorro frente a usar solo el LLM se presenta como estimado.

## Límites de los servicios gratuitos

| Servicio | Límite | Cómo se maneja |
| --- | --- | --- |
| [Apps Script](https://developers.google.com/apps-script/guides/services/quotas) | 6 minutos por ejecución y 90 minutos diarios de activadores | Lotes cortos y reanudables |
| [Render](https://render.com/docs/free) | Se duerme a los 15 minutos y tarda cerca de un minuto en despertar | Reintentos |
| [Supabase](https://supabase.com/docs/guides/platform/free-project-pausing) | Se pausa tras 7 días de poca actividad | Uso programado y revisar avisos |
| Gemini | Cuotas por revisar | Reintentos, o pasar a Claude si está activado |
| Claude (suscripción) | Comparte los límites del plan con el uso normal | Lotes; si se agotan, Gemini o pendientes |
| [AWS](https://aws.amazon.com/free/faqs/) | Créditos y plazo limitados en cuentas nuevas | Alerta de presupuesto y eliminar recursos |

Estos límites cambian; hay que confirmarlos al empezar cada fase.

## Riesgos

| Riesgo | Respuesta |
| --- | --- |
| Alcance demasiado grande | Cerrar la versión 1 antes de añadir extensiones |
| Archivar algo importante | Simulación, lista de remitentes protegidos y deshacer |
| Gmail etiqueta por conversación | Clasificar por hilo |
| Cola de SQS entrega repetidos | Identificar cada petición por hilo y último mensaje |
| Poco tiempo por la búsqueda de empleo | La fase 1 ya es útil por sí sola |

## Portafolio y hoja de vida

El README responde qué problema resuelve, por qué no bastan los filtros de Gmail, cómo se protegen los datos y qué resultados se midieron. Los filtros actúan sobre condiciones fijas; este sistema interpreta el contenido y aprende de las correcciones.

Cada tecnología entra a la hoja de vida solo cuando ya se usó. AWS se menciona después de la fase 4, y n8n después de implementarlo.

## Pendientes por decidir

- [x] Confirmar las categorías
- [x] Elegir nombre del proyecto
- [x] Definir qué remitentes nunca se archivan

## Pendiente de comprobar

- Activar el modo real en Gmail, ejecutar dos veces, deshacer y volver a aplicar (cierre de la fase 1). La simulación con 50 correos reales terminó sin errores el 23 de diciembre de 2026.
- Corregir un correo real desde el panel y recibir el resumen diario (cierre de la fase 3).
- Medir Gemini con una clave real.
- Desplegar en AWS, guardar capturas y eliminar los recursos (cierre de la fase 4).
- Leer un PDF real con OCR.
- Comprobar con correo real la pestaña Postulaciones, los recordatorios y deshacer una limpieza completa.
- Alojar n8n y enviar un aviso real por Telegram (aplazado). GitHub Actions ejecuta el flujo en un n8n real, con un receptor en lugar de Telegram.

## Mejoras hechas tras la simulación real

- Si una regla cambia, el panel muestra la última decisión. Lo que una persona ya corrigió no se toca.
- Las métricas cuentan solo las ejecuciones reales, y cada ejecución sustituye a las simulaciones anteriores.
- La regla de encuestas de Computrabajo reconoce el asunto con el nombre de la empresa.
- Las pestañas nuevas reciben su diseño al crearse. Las que ya existen no se modifican.
- Tras tres ejecuciones reales seguidas con errores, Tamiz envía un aviso al dueño de la cuenta. Es uno por racha.
- Dependabot propone actualizaciones de seguridad en GitHub.

## Mejoras de la revisión del 24 de diciembre

- **Reclutadores:** ninguna regla, ni las propias, archiva un correo con señales de proceso. Antes, 12 de 110 correos importantes de la evaluación acababan archivados.
- **Evaluación:** 170 correos inventados, con una mitad reservada para medir. Está en [evaluacion.md](evaluacion.md) y GitHub Actions vigila las reglas.
- **Enmascarado:** más nombres, apellidos frecuentes y frases como “Fulana te envió un mensaje”.
- **Postulaciones:** seguimiento en la hoja, recordatorios y enlace al calendario sin pedir permisos nuevos a Google.
- **Limpieza:** se deshace completa, no ejecución por ejecución.
- **IA:** el panel muestra llamadas, fallos y tiempos. Se reconocen más órdenes escondidas en los correos.
- **Firma:** una escritura repetida se rechaza.

## Reglas y privacidad, 29 de diciembre

- **Reglas:** cada una puede exigir remitente, asunto, cuerpo y que no lo escriba una persona, y se anula si el correo pide algo. Archivar publicidad necesita dos señales.
- **Categoría específica:** una factura de luz va a “Facturas y servicios” si la cuenta la tiene y, si no, a “Pagos y compras”.
- **Seguridad:** se reconoce qué le pasó a una cuenta, no solo la palabra código o contraseña.
- **Confidencias:** lo que alguien cuenta en confianza se queda en Google como “Por revisar”.
- **Enmascarado:** en medio de una frase, una palabra con mayúscula que no es corriente se oculta aunque no esté en la lista de nombres.

## Categorías por cuenta y varios correos

Añadido después de la tercera simulación real, el 24 de diciembre de 2026.

- La hoja manda: la pestaña Categorias define nombre, prioridad, archivado, resumen y recordatorio. El script envía a la API solo lo que necesita, y solo cuando cambia.
- Ninguna configuración quita los controles: la hoja los repone y la API rechaza una lista que los rompa.
- La prioridad que elige la persona sustituye a la que antes decidía la IA en cada correo.
- El análisis propone por grupos de remitentes, corrige la lista con cada grupo y después reparte los remitentes para medir cuántos encajan. Descarta las categorías con menos de 3 correos. La idea viene de [TnT-LLM](https://arxiv.org/abs/2403.12173) y [TopicGPT](https://arxiv.org/abs/2311.01449).
- Las categorías conocidas que una cuenta no usa se ofrecen a la IA por su nombre, para conservar sus reglas y el seguimiento de postulaciones.
- La clave de una cuenta conectada desde el panel es un HMAC de su nombre y un valor al azar con `SESSION_SECRET`. En la base solo está el valor al azar.
- Cinco correos de un dominio con la misma decisión de la IA, y ninguna distinta, proponen una regla. Si la descartas, no vuelve a aparecer.

## Privacidad: detección y enmascarado ampliados

Añadido el 24 de diciembre de 2026, al medir con correos escritos por otro autor.

- La prueba anterior era optimista: la había escrito quien escribió las reglas. Con correos inventados por Claude Sonnet sin ver las reglas, más de la mitad de los de salud o seguridad habría llegado a la IA.
- Las listas amplias de salud y seguridad solo cuentan si el correo no trata de empleo ni es un curso, un boletín o una promoción. Así, una vacante en una clínica no cae en Salud.
- Ninguna lista reconoce todo lo íntimo que escribe una persona. Por eso los mensajes desde correos gratuitos se quedan en Google, salvo que traten de un empleo.
- Ante la duda se prefiere marcar de más: un correo sensible se queda en la bandeja y no se archiva.

## Siguientes mejoras posibles

- Guardar menos: borrar del Registro y de la base lo que tenga más de un año.
- Avisar antes de que venza el token de Claude, que dura un año.
- Buscar y filtrar el historial en el panel, y confirmar varios correos a la vez.

## Cambios frente al diseño

- La cola de reintentos no guarda texto. La API anota qué hilo falló y Apps Script lo vuelve a enviar.
- La API recibe solo la cantidad de correos sensibles, no uno por uno.
- El identificador del hilo se guarda para abrirlo en Gmail desde el panel. Se desactiva con `ENVIAR_ENLACE`.
- La demo usa una base SQLite temporal que se crea de nuevo en cada arranque.
