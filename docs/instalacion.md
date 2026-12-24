# Instalación

Cada parte funciona sin las siguientes. Si solo quieres ordenar el correo con reglas, basta con la primera.

## 1. Apps Script

Repite estos pasos en cada cuenta de Gmail. Se pueden hacer desde una tableta con el navegador en modo de escritorio.

1. Crea una hoja de cálculo de Google. Será privada y guardará la configuración y el registro.
2. Abre **Extensiones > Apps Script**, borra lo que haya en `Código.gs` y pega el contenido de [`dist/Tamiz.js`](../apps-script/dist/Tamiz.js).
3. En **Configuración del proyecto**, marca **Mostrar el archivo de manifiesto `appsscript.json`** y reemplaza su contenido por [el del repositorio](../apps-script/appsscript.json).
4. Guarda y recarga la hoja. Aparece el menú **Tamiz**.
5. Elige **1. Preparar la hoja**. Google pide permisos y avisa de que la aplicación no está verificada, porque el script es tuyo.
6. Escribe tus nombres y apellidos en `MIS_NOMBRES`, en la pestaña Config.
7. Elige **2. Elegir remitentes protegidos**. Esos remitentes nunca se archivan.
8. Elige **3. Ejecutar ahora** y revisa la pestaña Simulacion. No se ha movido nada.
9. Si el resultado es correcto, elige **4. Activar modo real** y después **Activar ejecución cada hora**.

**Deshacer la última ejecución** quita las etiquetas y devuelve a la bandeja lo archivado. **Limpiar el correo acumulado** pregunta cuántos correos quieres ordenar (un número o TODO), sigue sola cada 5 minutos y te escribe al terminar. **Detener la limpieza** la corta. **Deshacer toda la última limpieza** revierte todos sus lotes de una vez; si son muchos, sigue sola cada 5 minutos. Una limpieza nueva sí vuelve a ordenar lo que deshiciste.

### Postulaciones y recordatorios

En modo real, Tamiz llena la pestaña **Postulaciones** con los correos de procesos y solicitudes. Puedes corregir cualquier celda, escribir notas y cambiar el estado: lo que escribas a mano se respeta y el estado nuevo aparece en **Siguiente paso** como sugerencia.

- `DIAS_SIN_RESPUESTA`: días sin novedades para marcar **Sin respuesta** (21).
- `DIAS_RECORDAR`: días para recordarte en el resumen un proceso que no has respondido (2).
- **Añadir al calendario** abre Google Calendar con la entrevista escrita. No se guarda hasta que tú lo confirmes. Comprueba antes la fecha: se lee del texto del correo.

Al actualizar una hoja de una versión anterior, las pestañas, columnas y opciones nuevas se añaden solas.

> El permiso completo de Gmail lo exige el servicio que usa Apps Script. El código no llama a ninguna función de borrado.

## 2. Base de datos en Supabase

1. Crea un proyecto gratuito y copia la conexión del **Transaction pooler**.
2. Úsala como `DATABASE_URL`. Las migraciones se aplican solas al arrancar la API.

Las tablas tienen RLS activado y ninguna política: la API pública de Supabase no puede leerlas. El plan gratuito [pausa los proyectos](https://supabase.com/docs/guides/platform/free-project-pausing) con poca actividad durante 7 días.

## 3. API y panel en Render

1. En Render crea un **Web Service** desde el repositorio, con entorno **Docker** y plan **Free**. Añade la variable `CON_CLAUDE=1`. También puedes usar [`render.yaml`](../render.yaml) como Blueprint. Sin claves, el servicio arranca cerrado: nadie puede entrar ni enviar correos.
2. Prepara las claves en tu equipo. El asistente las pide sin mostrarlas, comprueba Supabase y Claude, y crea `.env.render`:

   ```bash
   .venv/bin/python scripts/preparar_render.py personal trabajo
   ```

   Escribe un nombre por cada cuenta de Gmail.
3. En Render abre **Environment > Add from .env**, pega el contenido del archivo y guarda.
4. Comprueba el servicio con correos inventados y en modo simulación:

   ```bash
   .venv/bin/python scripts/probar_servicio.py https://TU-SERVICIO.onrender.com personal
   ```

5. En cada hoja, elige **Guardar clave de la API** y pega el `secret` de esa cuenta, completo (puede empezar por un guion); el script comprueba que el servicio lo reconoce. En Config cambia `API_URL`, `CUENTA` y `USAR_API`.
6. Borra `.env.render`.

Con Gemini, crea las claves con `python -m app.clave cuenta` y `python -m app.clave panel`, dentro de `api/`. La lista de variables está en [`.env.example`](../.env.example).

`TAMIZ_ACCOUNTS` define qué proveedor usa cada cuenta y en qué orden:

```json
{"personal": {"secret": "…", "providers": ["claude", "gemini"]}, "trabajo": {"secret": "…", "providers": ["gemini"]}}
```

## 4. Proveedor de IA

**Gemini.** Crea una clave en Google AI Studio y ponla en `GEMINI_API_KEY`. Lee antes las [condiciones del nivel gratuito](https://ai.google.dev/gemini-api/terms).

**Claude con tu suscripción.** Ejecuta `claude setup-token` en tu equipo y guarda el resultado en `CLAUDE_CODE_OAUTH_TOKEN`. Construye la imagen con `CON_CLAUDE=1`; en Render basta una variable de entorno con ese nombre. Úsalo solo con tus propias cuentas: para ofrecer el servicio a otras personas hace falta `ANTHROPIC_API_KEY`.

Claude se ejecuta sin herramientas y recibe el correo como datos.

## 5. Extensiones opcionales

| Extensión | Cómo se activa |
| --- | --- |
| Modelo local | Imagen con `CON_ML=1` y `MODELO_LOCAL=1`. Aprende de tus correcciones y descarta el texto |
| Búsqueda de casos parecidos | `RAG=1`. En PostgreSQL usa pgvector |
| Borradores | Pon la etiqueta `Tamiz/Responder` y elige **Crear borradores**. Nunca se envían solos |
| Texto de PDF | `ADJUNTOS_PDF` en `SI`. El OCR es de Google Drive |
| Alertas | Importa [`n8n/alertas.json`](../n8n/alertas.json), pon tu chat de Telegram y copia la dirección del webhook en `ALERT_WEBHOOK_URL` |
| Conector MCP | `MCP_TOKEN` de 32 caracteres o más y `mcp` como proveedor de la cuenta |

Para conectar Claude Code al conector MCP:

```bash
claude mcp add --transport http tamiz https://TU-SERVICIO/mcp/ --header "Authorization: Bearer TU_TOKEN"
```

Los conectores de la web de claude.ai piden OAuth, que este proyecto no incluye.

## Otras categorías

Edita [`config/categorias.json`](../config/categorias.json) y ejecuta `python scripts/generar_apps_script.py`. En [`categorias.soporte.json`](../config/categorias.soporte.json) hay un ejemplo para un equipo de soporte.
