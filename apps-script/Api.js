/** Cliente de la API. Cada petición va firmada con la clave de esta cuenta. */

function hex_(bytes) {
  return bytes.map((b) => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}

function claveApi_() {
  const k = PropertiesService.getScriptProperties().getProperty('API_CLAVE');
  if (!k) throw new Error('Falta la clave de la API. Usa el menú Tamiz > Conectar con el servicio.');
  return k;
}

function hmac_(texto, clave) {
  return hex_(Utilities.computeHmacSha256Signature(texto, clave, Utilities.Charset.UTF_8));
}

/** Seudónimo estable del hilo; con otra clave da otro valor. */
function hashHilo_(id) {
  return hmac_('hilo:' + id, claveApi_()).slice(0, 40);
}

/** limite: hora a partir de la cual ya no se reintenta. */
function llamarApi_(cfg, metodo, ruta, datos, limite) {
  const cuerpo = datos === undefined ? '' : JSON.stringify(datos);
  let ultimo = '';
  // Render tarda cerca de un minuto en despertar: por eso hay reintentos.
  for (let intento = 0; intento < 3; intento++) {
    if (intento && limite && Date.now() + intento * 15000 > limite) break;
    if (intento) Utilities.sleep(intento * 15000);
    const ts = String(Math.floor(Date.now() / 1000));
    let r;
    try {
      r = UrlFetchApp.fetch(cfg.apiUrl + ruta, {
        method: metodo.toLowerCase(),
        contentType: 'application/json',
        payload: cuerpo || undefined,
        muteHttpExceptions: true,
        followRedirects: false,
        headers: {
          'X-Tamiz-Account': cfg.cuenta,
          'X-Tamiz-Timestamp': ts,
          'X-Tamiz-Signature': hmac_([ts, metodo, ruta, cuerpo].join('\n'), claveApi_()),
        },
      });
    } catch (e) {
      ultimo = 'sin conexión';
      continue;
    }
    const codigo = r.getResponseCode();
    if (codigo >= 200 && codigo < 300) {
      try {
        return JSON.parse(r.getContentText());
      } catch (e) {
        ultimo = 'respuesta que no es JSON';
        continue;
      }
    }
    ultimo = 'código ' + codigo;
    if (codigo < 500 && codigo !== 429) break;
  }
  if (ultimo === 'código 401') {
    const error = new Error('El servicio rechazó la clave o el nombre de la cuenta (código 401).');
    error.claveRechazada = true;
    throw error;
  }
  throw new Error('La API no respondió bien (' + ultimo + ')');
}
