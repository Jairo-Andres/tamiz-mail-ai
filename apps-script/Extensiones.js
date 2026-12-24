/** Fase 5: PDF, borradores con contexto y aprendizaje. Todo es opcional. */

const MAX_PDF = 5 * 1024 * 1024;

/** Lee el texto con el OCR de Google. El PDF original nunca sale de la cuenta. */
function textoDePdf_(mensaje) {
  const partes = [];
  mensaje.getAttachments({ includeInlineImages: false }).slice(0, 2).forEach((a) => {
    if (a.getContentType() !== 'application/pdf' || a.getSize() > MAX_PDF) return;
    let temporal = null;
    try {
      temporal = Drive.Files.create({ name: 'tamiz-temporal', mimeType: 'application/vnd.google-apps.document' }, a.copyBlob(), { ocrLanguage: 'es' });
      const r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + temporal.id + '/export?mimeType=text/plain', {
        headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true,
      });
      if (r.getResponseCode() === 200) partes.push(r.getContentText().slice(0, 3000));
    } catch (e) {
      console.warn('No se pudo leer un PDF');
    } finally {
      // Solo elimina la copia temporal que acaba de crear en Drive.
      if (temporal) Drive.Files.remove(temporal.id);
    }
  });
  return partes.join('\n');
}

/** El texto enmascarado se usa para ajustar el modelo y la API lo descarta. */
function aprenderDe_(correo, categoria, ctx) {
  if (detectarSensible({ de: correo.de, dominio: correo.dominio, asunto: correo.asunto, texto: correo.todo })) return;
  const envio = prepararParaApi(correo, ctx.cfg.misNombres);
  if (envio.problema) return;
  try {
    llamarApi_(ctx.cfg, 'POST', '/v1/learn', { domain: correo.dominio, subject: envio.subject, snippet: envio.snippet, category: categoria });
  } catch (e) {
    ctx.errores.push('Aprendizaje: ' + String(e.message || e));
  }
}

/** Crea borradores para los hilos con la etiqueta Tamiz/Responder. Nunca envía. */
function crearBorradores() {
  return conCandado_(() => {
    const cfg = leerConfig_();
    if (!cfg.usarApi) return 'Los borradores necesitan la API.';
    const etiqueta = GmailApp.getUserLabelByName(PREFIJO + 'Responder') || GmailApp.createLabel(PREFIJO + 'Responder');
    const porHash = {};
    const estado = leerEstado_();
    Object.keys(estado).forEach((id) => { if (estado[id].hash) porHash[estado[id].hash] = id; });
    let hechos = 0;
    let omitidos = 0;
    etiqueta.getThreads(0, 5).forEach((hilo) => {
      const correo = leerHilo_(hilo, cfg);
      if (!correo || detectarSensible({ de: correo.de, dominio: correo.dominio, asunto: correo.asunto, texto: correo.todo })) { omitidos++; return; }
      const op = { nombres: cfg.misNombres.concat(nombreRemitente(correo.de)), numerar: true };
      const m = enmascarar(correo.asunto + '\n' + correo.texto.slice(0, 2000), op);
      if (quedanDatos(m.texto)) { omitidos++; return; }
      const similares = llamarApi_(cfg, 'POST', '/v1/search', { text: m.texto.slice(0, 700), limit: 3 }).results
        .map((r) => porHash[r.thread_hash]).filter((id) => id && id !== correo.id);
      const contexto = similares.map((id) => {
        const otro = leerHilo_(GmailApp.getThreadById(id), cfg);
        const e = otro && prepararParaApi(otro, cfg.misNombres);
        return e && !e.problema && !detectarSensible({ de: otro.de, asunto: otro.asunto, texto: otro.todo }) ? e.subject + '\n' + e.snippet : '';
      }).filter(String);
      const r = llamarApi_(cfg, 'POST', '/v1/draft', { text: m.texto, context: contexto });
      hilo.createDraftReply(restaurar(r.draft, m.mapa));
      hilo.removeLabel(etiqueta);
      hechos++;
    });
    return hechos + ' borradores creados y ' + omitidos + ' omitidos por tener datos sensibles. Revísalos antes de enviar.';
  });
}
