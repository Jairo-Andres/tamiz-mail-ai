/** Flujo principal: lee, decide, registra y aplica. */

const LIMITE_MS = 4.5 * 60 * 1000; // Apps Script corta a los 6 minutos.
const MAX_ACCIONES = 700;
const LOTE_API = 5; // Una sola llamada a la IA por petición: Render gratuito es lento.

/** La llama el activador cada hora y también el menú. */
function ejecutar() {
  return correr_(true);
}

function correr_(conRecientes) {
  return conCandado_(() => {
    completarConfig_();
    const cfg = leerConfig_();
    const ctx = nuevaEjecucion_(cfg);
    try {
      cfg.problemas.forEach((p) => ctx.errores.push('Categorias: ' + p));
      alCambiarCategorias_();
      if (cfg.usarApi) intentarSincronizar_(ctx);
      reintentarPendientes_(ctx);
      if (conRecientes) procesarHilos_(GmailApp.getInboxThreads(0, cfg.lote), ctx);
      if (cfg.real) limpiarAcumulado_(ctx);
      if (cfg.real) revisarPostulacionesDelDia_(cfg);
      if (cfg.real) mantenerCategorias_(ctx);
    } catch (e) {
      ctx.errores.push(String(e && e.message || e));
    }
    return cerrarEjecucion_(ctx);
  });
}

function revisarPostulacionesDelDia_(cfg) {
  const props = PropertiesService.getScriptProperties();
  const hoy = new Date().toDateString();
  if (props.getProperty('DIA_POSTULACIONES') === hoy) return;
  marcarSinRespuesta_(cfg, Date.now());
  props.setProperty('DIA_POSTULACIONES', hoy);
}

/** Sin el servicio, las reglas siguen funcionando y lo demás queda pendiente. */
function intentarSincronizar_(ctx) {
  try {
    sincronizar_(ctx);
  } catch (e) {
    ctx.sinApi = true;
    ctx.errores.push(String(e && e.message || e));
  }
}

function conCandado_(f) {
  const candado = LockService.getScriptLock();
  if (!candado.tryLock(1000)) return 'Ya hay una ejecución en curso.';
  try {
    return f();
  } finally {
    candado.releaseLock();
  }
}

function nuevaEjecucion_(cfg) {
  return {
    cfg: cfg, run: Utilities.getUuid(), inicio: Date.now(), limite: Date.now() + LIMITE_MS,
    estado: leerEstado_(), etiquetas: {}, vistos: {}, reglasApi: [], reintentarHashes: {}, archivados: {},
    total: 0, aplicados: 0, saltados: 0, sensibles: 0, errores: [], decisiones: [], acciones: [], simuladas: [],
  };
}

function hayTiempo_(ctx) {
  return Date.now() < ctx.limite;
}

/** Ya procesado: mismo último mensaje y una situación final. */
function yaProcesado_(ctx, id, fecha) {
  const e = ctx.estado[id];
  if (!e || e.fecha < fecha) return false;
  // Quien pide otra limpieza quiere volver a ordenar lo que deshizo antes.
  if (e.situacion === 'deshecho' && ctx.limpieza) return false;
  if (e.situacion === 'sin_ia') return !ctx.cfg.usarApi;
  if (e.situacion === 'pendiente') return !ctx.reintentarHashes[e.hash] && e.reintentar > Date.now();
  return true;
}

function procesarHilos_(hilos, ctx) {
  const listos = [];
  const paraApi = [];
  for (const hilo of hilos) {
    if (!hayTiempo_(ctx)) break;
    const id = hilo.getId();
    if (ctx.vistos[id]) continue;
    ctx.vistos[id] = true;
    if (ctx.cfg.real && yaProcesado_(ctx, id, hilo.getLastMessageDate().getTime())) {
      ctx.saltados++;
      continue;
    }
    try {
      const correo = leerHilo_(hilo, ctx.cfg);
      if (!correo) { ctx.saltados++; continue; }
      ctx.total++;
      const d = decidirSinIa_(correo, ctx);
      if (d) {
        if (d.source === 'sensible') ctx.sensibles++;
        listos.push({ hilo: hilo, correo: correo, decision: d });
        continue;
      }
      if (!ctx.cfg.usarApi) {
        listos.push({ hilo: hilo, correo: correo, situacion: 'sin_ia', decision: revision_('Ninguna regla lo reconoce') });
        continue;
      }
      const envio = prepararParaApi(correo, ctx.cfg.misNombres);
      if (envio.problema) {
        listos.push({ hilo: hilo, correo: correo, decision: revision_('No se envió: ' + envio.problema.toLowerCase()) });
      } else {
        paraApi.push({ hilo: hilo, correo: correo, envio: envio });
      }
    } catch (e) {
      ctx.errores.push('Hilo ' + id + ': ' + String(e && e.message || e));
    }
  }
  aplicarDecisiones_(listos, ctx);
  for (let i = 0; i < paraApi.length && hayTiempo_(ctx); i += LOTE_API) {
    aplicarDecisiones_(consultarApi_(paraApi.slice(i, i + LOTE_API), ctx), ctx);
  }
}

function revision_(motivo) {
  return { category: 'por_revisar', reason: motivo, source: 'revision' };
}

function decidirSinIa_(correo, ctx) {
  return detectarSensible({ de: correo.de, dominio: correo.dominio, asunto: correo.asunto, texto: correo.todo }) ||
    clasificarPorReglas(correo, ctx.cfg.reglas.concat(ctx.reglasApi)) ||
    (ctx.cfg.usarApi && !ctx.cfg.enviarPersonales ? decidirPersonal(correo) : null);
}

function consultarApi_(lote, ctx) {
  let respuesta;
  const porHash = {};
  const items = lote.map((x) => {
    const hash = hashHilo_(x.correo.id);
    porHash[hash] = x;
    return {
      thread_hash: hash,
      last_message_at: new Date(x.correo.fecha).toISOString(),
      gmail_ref: ctx.cfg.enviarEnlace ? x.correo.id : null,
      domain: x.correo.dominio,
      subject: x.envio.subject,
      snippet: x.envio.snippet,
      active_signal: hayIndicioDeProceso(x.correo),
    };
  });
  try {
    if (ctx.sinApi) throw new Error('');
    respuesta = llamarApi_(ctx.cfg, 'POST', '/v1/classify', {
      run: { id: ctx.run, mode: ctx.cfg.real ? 'real' : 'simulacion', started_at: new Date(ctx.inicio).toISOString() },
      items: items,
    });
  } catch (e) {
    if (!ctx.sinApi) ctx.errores.push(String(e.message || e));
    // El correo no se pierde: queda en la bandeja y se reintenta.
    items.forEach((it) => dejarPendiente_(ctx, porHash[it.thread_hash], it.thread_hash, Date.now() + 15 * 60 * 1000));
    return [];
  }
  const salida = [];
  items.forEach((it) => {
    const x = porHash[it.thread_hash];
    const r = (respuesta.results || []).find((y) => y.thread_hash === it.thread_hash);
    if (!r || r.status === 'pending') {
      dejarPendiente_(ctx, x, it.thread_hash, r && r.retry_at ? Date.parse(r.retry_at) : Date.now() + 15 * 60 * 1000);
      return;
    }
    const c = categoriaActiva(r.category);
    // La API no puede usar una categoría que solo se decide con reglas.
    const valida = c && !c.solo_reglas && r.status === 'classified';
    salida.push({
      hilo: x.hilo, correo: x.correo, desdeApi: true,
      decision: valida ? { category: r.category, reason: r.reason, source: r.source } : revision_(r.reason || 'Respuesta no válida'),
    });
  });
  return salida;
}

function dejarPendiente_(ctx, x, hash, cuando) {
  if (ctx.cfg.real) {
    guardarEstado_(ctx.estado, [{ id: x.correo.id, hash: hash, fecha: x.correo.fecha, categoria: '', situacion: 'pendiente', reintentar: cuando }]);
  } else {
    ctx.simuladas.push(filaSimulada_(x.correo, revision_('Pendiente: el servicio de IA no respondió'), 'Nada, se reintenta'));
  }
}

function filaSimulada_(correo, d, accion) {
  return [new Date(correo.fecha), correo.de, correo.asunto, categoriaPorId(d.category).nombre, accion, d.source, d.reason, enlace_(correo.id)];
}

function enlace_(id) {
  return 'https://mail.google.com/mail/#all/' + id;
}

function accionEnTexto_(x, plan, cfg) {
  const c = categoriaPorId(x.decision.category);
  if (plan.archivar) return 'Etiquetar y archivar';
  return c.dias && debeArchivar(c.id, x.correo, cfg.protegidos) ? 'Etiquetar y archivar a los ' + c.dias + ' días' : 'Etiquetar y dejar en bandeja';
}

/** Primero registra el plan y después lo aplica: así un corte a mitad se puede deshacer. */
function aplicarDecisiones_(items, ctx) {
  if (!items.length) return;
  const planes = items.map((x) => planear_(x.hilo, x.correo, x.decision, ctx.cfg));
  if (!ctx.cfg.real) {
    items.forEach((x, i) => {
      ctx.simuladas.push(filaSimulada_(x.correo, x.decision, accionEnTexto_(x, planes[i], ctx.cfg)));
      anotarParaApi_(ctx, x, planes[i], false);
    });
    return;
  }
  const hashes = items.map((x) => (ctx.cfg.usarApi ? hashHilo_(x.correo.id) : ''));
  const primera = agregarFilas_('Registro', items.map((x, i) => [
    new Date(), ctx.run, x.correo.id, hashes[i], x.correo.de, x.correo.asunto, x.decision.category, x.decision.source,
    x.decision.reason, categoriaPorId(x.decision.category).prioridad, planes[i].poner, planes[i].quitar.join(', '),
    planes[i].archivar ? 'SI' : 'NO', 'planeada', ctx.limpieza || '',
  ]));
  SpreadsheetApp.flush();
  const situaciones = items.map((x, i) => {
    try {
      aplicar_(x.hilo, planes[i], ctx.etiquetas);
      if (planes[i].archivar) ctx.archivados[x.correo.id] = true;
      anotarParaApi_(ctx, x, planes[i], true);
      ctx.aplicados++;
      return ['aplicada'];
    } catch (e) {
      ctx.errores.push('Hilo ' + x.correo.id + ': ' + String(e && e.message || e));
      return ['planeada'];
    }
  });
  hoja_('Registro').getRange(primera, 14, situaciones.length, 1).setValues(situaciones);
  guardarEstado_(ctx.estado, items.filter((x, i) => situaciones[i][0] === 'aplicada').map((x) => ({
    id: x.correo.id, hash: ctx.cfg.usarApi ? hashHilo_(x.correo.id) : '', fecha: x.correo.fecha,
    categoria: x.decision.category, situacion: x.situacion || 'lista',
  })));
  anotarPostulaciones_(items.filter((x, i) => situaciones[i][0] === 'aplicada' && !x.decision.vencido), ctx);
}

/** De lo sensible la API solo recibe la cantidad, nunca el hilo. */
function anotarParaApi_(ctx, x, plan, aplicada) {
  if (!ctx.cfg.usarApi || x.decision.source === 'sensible') return;
  const hash = hashHilo_(x.correo.id);
  if (!x.desdeApi) {
    ctx.decisiones.push({
      thread_hash: hash, last_message_at: new Date(x.correo.fecha).toISOString(), domain: x.correo.dominio,
      gmail_ref: ctx.cfg.enviarEnlace ? x.correo.id : null,
      category: x.decision.category, source: x.decision.source, reason: x.decision.reason,
    });
  }
  ctx.acciones.push({ thread_hash: hash, type: 'label', applied: aplicada });
  if (plan.archivar) ctx.acciones.push({ thread_hash: hash, type: 'archive', applied: aplicada });
}

function reintentarPendientes_(ctx) {
  if (!ctx.cfg.real || !ctx.cfg.usarApi) return;
  const ids = Object.keys(ctx.estado)
    .filter((id) => ctx.estado[id].situacion === 'pendiente' && !yaProcesado_(ctx, id, ctx.estado[id].fecha))
    .slice(0, 20);
  procesarHilos_(ids.map((id) => GmailApp.getThreadById(id)).filter(Boolean), ctx);
}

/**
 * Correo acumulado: recorre la bandeja anterior a la fecha de inicio.
 * Solo avanza por los hilos que siguen en la bandeja, porque los archivados
 * salen de la búsqueda. Repite la vuelta hasta que ya no haya nada nuevo o se
 * complete la cantidad pedida. Solo cuenta lo aplicado: un correo que falla
 * siempre no la deja dando vueltas.
 */
function limpiarAcumulado_(ctx) {
  const props = PropertiesService.getScriptProperties();
  const crudo = props.getProperty('ACUMULADO');
  if (!crudo) return;
  const a = JSON.parse(crudo);
  ctx.limpieza = a.id || '';
  // El informe a la API no puede pasar de 256 KB; el resto sigue en la próxima ejecución.
  while (hayTiempo_(ctx) && ctx.acciones.length < MAX_ACCIONES) {
    if (!props.getProperty('ACUMULADO')) return; // La detuvieron desde el menú.
    if (a.quedan === 0) return terminarLimpieza_(a, ctx);
    const hilos = GmailApp.search('in:inbox before:' + a.antes, a.desde, a.quedan ? Math.min(ctx.cfg.lote, a.quedan) : ctx.cfg.lote);
    if (!hilos.length) {
      if (!a.nuevos) return terminarLimpieza_(a, ctx);
      a.desde = 0;
      a.nuevos = 0;
    } else {
      const antes = ctx.aplicados;
      procesarHilos_(hilos, ctx);
      const hechos = ctx.aplicados - antes;
      const archivados = hilos.filter((h) => ctx.archivados[h.getId()]).length;
      a.nuevos += hechos;
      a.desde += hilos.length - archivados;
      a.hechos = (a.hechos || 0) + hechos;
      a.archivados = (a.archivados || 0) + archivados;
      if (a.quedan) a.quedan -= hechos;
    }
    if (props.getProperty('ACUMULADO')) props.setProperty('ACUMULADO', JSON.stringify(a));
  }
}

/** La llama su propio activador cada 5 minutos hasta terminar. */
function continuarLimpieza() {
  if (!PropertiesService.getScriptProperties().getProperty('ACUMULADO') || !leerConfig_().real) return detenerLimpieza_();
  return correr_(false);
}

/** Devuelve cuántos correos llevaba, o null si no había una limpieza en curso. */
function detenerLimpieza_() {
  const props = PropertiesService.getScriptProperties();
  const crudo = props.getProperty('ACUMULADO');
  props.deleteProperty('ACUMULADO');
  borrarActivadores_(['continuarLimpieza']);
  return crudo ? JSON.parse(crudo).hechos || 0 : null;
}

/** Un lote del deshacer completo. Si no alcanza el tiempo, su activador sigue cada 5 minutos. */
function continuarDeshacer() {
  const props = PropertiesService.getScriptProperties();
  return conCandado_(() => {
    const id = props.getProperty('DESHACER_LIMPIEZA');
    const terminar = () => {
      props.deleteProperty('DESHACER_LIMPIEZA');
      borrarActivadores_(['continuarDeshacer']);
    };
    if (!id) return terminar();
    const r = deshacerFilas_((f) => f[14] === id, Date.now() + LIMITE_MS);
    const cfg = leerConfig_();
    const items = r.hechos.filter((x) => x.thread_hash).map((x) => ({ run_id: x.run_id, thread_hash: x.thread_hash }));
    for (let i = 0; cfg.usarApi && i < items.length; i += 500) {
      try {
        llamarApi_(cfg, 'POST', '/v1/sync/ack', { undone_items: items.slice(i, i + 500) });
      } catch (e) {
        r.errores.push('El panel no se enteró: ' + String(e.message || e));
      }
    }
    if (!r.quedan) terminar();
    return r;
  });
}

function terminarLimpieza_(a, ctx) {
  detenerLimpieza_();
  const pendientes = Object.keys(ctx.estado).filter((id) => ctx.estado[id].situacion === 'pendiente').length;
  try {
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: 'Tamiz: limpieza terminada',
      htmlBody: '<p>' + (a.hechos || 0) + ' correos ordenados y ' + (a.archivados || 0) + ' archivados. No se borró ninguno.</p>' +
        (pendientes ? '<p>' + pendientes + ' siguen pendientes porque la IA no respondió. Se reintentan en las próximas ejecuciones.</p>' : '') +
        '<p>El detalle está en la pestaña Registro de tu hoja.</p>',
    });
  } catch (e) {
    console.warn('No se pudo avisar del final de la limpieza: ' + e.message);
  }
}

/** Órdenes del panel: deshacer, correcciones y reglas aprobadas. */
function sincronizar_(ctx) {
  const s = llamarApi_(ctx.cfg, 'GET', '/v1/sync');
  enviarCategorias_(ctx.cfg, s.categories_version);
  ctx.reglasApi = s.rules || [];
  (s.retry || []).forEach((h) => { ctx.reintentarHashes[h] = true; });
  if (!ctx.cfg.real) return;
  const hechos = { undone_runs: [], corrections: [] };
  (s.undo_runs || []).forEach((run) => {
    const r = deshacerEjecucion_(run);
    if (r.errores.length) ctx.errores.push('Deshacer: ' + r.errores[0]);
    else hechos.undone_runs.push(run);
  });
  ctx.estado = leerEstado_();
  const porHash = {};
  Object.keys(ctx.estado).forEach((id) => { if (ctx.estado[id].hash) porHash[ctx.estado[id].hash] = id; });
  (s.corrections || []).forEach((c) => {
    const id = porHash[c.thread_hash];
    const hilo = id && GmailApp.getThreadById(id);
    if (hilo && categoriaActiva(c.category)) corregir_(hilo, c.category, ctx);
    hechos.corrections.push(c.id);
  });
  if (hechos.undone_runs.length || hechos.corrections.length) llamarApi_(ctx.cfg, 'POST', '/v1/sync/ack', hechos);
}

function corregir_(hilo, categoria, ctx) {
  const correo = leerHilo_(hilo, ctx.cfg);
  if (!correo) return;
  const c = categoriaPorId(categoria);
  if ((!c.archivar || c.dias) && !hilo.isInInbox()) hilo.moveToInbox();
  aplicarDecisiones_([{ hilo: hilo, correo: correo, desdeApi: true, decision: { category: categoria, reason: 'Corregido en el panel', source: 'correccion' } }], ctx);
  ctx.vistos[correo.id] = true;
  aprenderDe_(correo, categoria, ctx);
}

function cerrarEjecucion_(ctx) {
  const modo = ctx.cfg.real ? 'real' : 'simulacion';
  if (!ctx.cfg.real) {
    const h = hoja_('Simulacion');
    if (h.getLastRow() > 1) h.getRange(2, 1, h.getLastRow() - 1, HOJAS.Simulacion.length).clearContent();
    agregarFilas_('Simulacion', ctx.simuladas);
  }
  if (ctx.cfg.usarApi && !ctx.sinApi) {
    try {
      llamarApi_(ctx.cfg, 'POST', '/v1/actions', {
        run: {
          id: ctx.run, mode: modo, started_at: new Date(ctx.inicio).toISOString(), finished_at: new Date().toISOString(),
          total: ctx.total, skipped: ctx.saltados, sensitive: ctx.sensibles, errors: ctx.errores.length,
        },
        funnel: ctx.cfg.real ? contarPostulaciones_() : {},
        decisions: ctx.decisiones,
        actions: ctx.acciones,
      });
    } catch (e) {
      ctx.errores.push('No se pudo informar a la API: ' + String(e.message || e));
    }
  }
  agregarFilas_('Ejecuciones', [[ctx.run, new Date(ctx.inicio), new Date(), modo, ctx.total, ctx.saltados, ctx.errores.length, ctx.errores.slice(0, 5).join(' | ')]]);
  vigilarFallos_(ctx);
  return (ctx.cfg.real ? 'Listo' : 'Simulación lista, no se movió nada') + ': ' + ctx.total + ' revisados, ' +
    ctx.saltados + ' sin cambios, errores: ' + ctx.errores.length + '.';
}
