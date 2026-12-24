/** Menú de la hoja, asistente inicial y activadores. */

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Tamiz')
    .addItem('1. Preparar la hoja', 'prepararHoja')
    .addItem('2. Elegir remitentes protegidos', 'asistenteProtegidos')
    .addItem('3. Ejecutar ahora', 'ejecutarDesdeMenu')
    .addItem('4. Activar modo real', 'activarModoReal')
    .addSeparator()
    .addItem('Limpiar el correo acumulado', 'iniciarAcumulado')
    .addItem('Detener la limpieza', 'detenerLimpieza')
    .addItem('Deshacer la última ejecución', 'deshacerUltima')
    .addItem('Deshacer toda la última limpieza', 'deshacerLimpieza')
    .addItem('Volver a simulación', 'volverASimulacion')
    .addSeparator()
    .addItem('Activar ejecución cada hora', 'activarHorario')
    .addItem('Pausar ejecución automática', 'pausarHorario')
    .addItem('Guardar clave de la API', 'guardarClaveApi')
    .addItem('Crear borradores (etiqueta Tamiz/Responder)', 'crearBorradoresDesdeMenu')
    .addToUi();
}

function avisar_(texto) {
  SpreadsheetApp.getUi().alert('Tamiz', String(texto), SpreadsheetApp.getUi().ButtonSet.OK);
}

function confirmar_(texto) {
  const ui = SpreadsheetApp.getUi();
  return ui.alert('Tamiz', texto, ui.ButtonSet.YES_NO) === ui.Button.YES;
}

function prepararHoja() {
  Object.keys(HOJAS).forEach(hoja_);
  completarConfig_();
  avisar_('Hoja lista. Revisa la pestaña Config y sigue con el paso 2.');
}

/** Remitentes más frecuentes de la bandeja, para decidir cuáles proteger. */
function contarRemitentes_(maximo) {
  const cuenta = {};
  GmailApp.getInboxThreads(0, maximo).forEach((h) => {
    const m = h.getMessages();
    const d = direccionDe(m[m.length - 1].getFrom());
    if (d) cuenta[d] = (cuenta[d] || 0) + 1;
  });
  return Object.keys(cuenta).map((d) => [d, cuenta[d]]).sort((a, b) => b[1] - a[1]);
}

function asistenteProtegidos() {
  const top = contarRemitentes_(200).slice(0, 25);
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Remitentes más frecuentes',
    top.map((x, i) => (i + 1) + '. ' + x[0] + ' (' + x[1] + ')').join('\n') +
    '\n\nEscribe los que nunca se deben archivar, separados por comas: el número de la lista, un correo o un dominio. Puedes dejarlo vacío.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const ya = leerFilas_('Protegidos').map((f) => String(f[0]).toLowerCase());
  const elegidos = leerElegidos_(r.getResponseText(), top.map((x) => x[0]));
  const nuevos = elegidos.validos.filter((x) => !ya.includes(x));
  agregarFilas_('Protegidos', nuevos.map((x) => [x, 'Elegido en el asistente']));
  PropertiesService.getScriptProperties().setProperty('ASISTENTE', 'listo');
  avisar_((nuevos.length ? 'Añadidos: ' + nuevos.join(', ') : 'No se añadió ninguno nuevo') + '.' +
    (elegidos.ignorados.length ? '\n\nNo entendí: ' + elegidos.ignorados.join(', ') + '.' : '') +
    '\n\nPuedes añadir más direcciones o dominios en la pestaña Protegidos.');
}

/** Acepta el número de la lista, una dirección o un dominio. */
function leerElegidos_(texto, lista) {
  const validos = [];
  const ignorados = [];
  String(texto || '').toLowerCase().split(/[\s,;]+/).filter(String).forEach((x) => {
    const limpio = x.replace(/^[<@]+|[>.]+$/g, '');
    const v = /^\d+$/.test(limpio) ? lista[Number(limpio) - 1] : /^([^\s@]+@)?[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(limpio) ? limpio : '';
    if (!v) ignorados.push(x);
    else if (!validos.includes(v)) validos.push(v);
  });
  return { validos: validos, ignorados: ignorados };
}

function ejecutarDesdeMenu() {
  avisar_(ejecutar());
}

function activarModoReal() {
  if (PropertiesService.getScriptProperties().getProperty('ASISTENTE') !== 'listo') {
    return avisar_('Primero completa el paso 2: elegir remitentes protegidos.');
  }
  if (!leerFilas_('Simulacion').length) return avisar_('Primero ejecuta una simulación y revisa el resultado.');
  if (!confirmar_('Desde ahora Tamiz va a etiquetar y archivar correos. Nunca borra y se puede deshacer. ¿Activar?')) return;
  cambiarConfig_('MODO', 'real');
  avisar_('Modo real activo.');
}

function volverASimulacion() {
  cambiarConfig_('MODO', 'simulacion');
  detenerLimpieza_();
  avisar_('Tamiz vuelve a simular: no moverá nada.');
}

function iniciarAcumulado() {
  if (!leerConfig_().real) return avisar_('Activa primero el modo real.');
  const ui = SpreadsheetApp.getUi();
  const props = PropertiesService.getScriptProperties();
  const r = ui.prompt('Limpiar el correo acumulado',
    (props.getProperty('ACUMULADO') ? 'Ya hay una limpieza en curso: si aceptas, empieza una nueva.\n\n' : '') +
    '¿Cuántos correos de Recibidos quieres ordenar? Empieza por los más recientes que falten.\n\nEscribe un número, por ejemplo 200, o la palabra TODO.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const cantidad = leerCantidad_(r.getResponseText());
  if (cantidad === null) return avisar_('No empezó. Escribe un número mayor que cero o la palabra TODO.');
  const ocupado = conCandado_(() => {
    borrarActivadores_(['continuarLimpieza']);
    props.setProperty('ACUMULADO', JSON.stringify({ id: Utilities.getUuid(), antes: Math.floor(Date.now() / 1000), desde: 0, nuevos: 0, quedan: cantidad || undefined }));
    ScriptApp.newTrigger('continuarLimpieza').timeBased().everyMinutes(5).create();
  });
  if (ocupado) return avisar_(ocupado + ' Espera unos minutos y vuelve a intentarlo.');
  avisar_('La limpieza de ' + (cantidad ? cantidad + ' correos' : 'todo Recibidos') + ' empieza en unos 5 minutos y sigue sola hasta terminar. ' +
    'Puedes cerrar la hoja.\n\nEl avance está en la pestaña Ejecuciones y te llegará un correo al final.');
}

/** Un número, 0 para todo o null si no se entiende. */
function leerCantidad_(texto) {
  const t = normalizar(texto).trim();
  if (t === 'todo' || t === 'todos') return 0;
  const n = /^(\d+|\d{1,3}([.,]\d{3})+)$/.test(t) ? Number(t.replace(/[.,]/g, '')) : 0;
  return n > 0 ? n : null;
}

function detenerLimpieza() {
  const hechos = detenerLimpieza_();
  avisar_(hechos === null ? 'No hay ninguna limpieza en curso.' :
    'Limpieza detenida. Llevaba ' + hechos + ' correos. Si había un lote en marcha, termina ese y no sigue.');
}

function deshacerUltima() {
  const filas = leerFilas_('Registro').filter((f) => f[13] === 'aplicada' || f[13] === 'planeada');
  if (!filas.length) return avisar_('No hay nada que deshacer.');
  const run = filas[filas.length - 1][1];
  const n = filas.filter((f) => f[1] === run).length;
  if (!confirmar_('Se van a deshacer ' + n + ' cambios de la última ejecución. ¿Continuar?')) return;
  const r = conCandado_(() => {
    const s = deshacerEjecucion_(run);
    const cfg = leerConfig_();
    if (cfg.usarApi) {
      try { llamarApi_(cfg, 'POST', '/v1/sync/ack', { undone_runs: [run], corrections: [] }); } catch (e) { s.errores.push(e.message); }
    }
    return s;
  });
  avisar_(typeof r === 'string' ? r : r.hechos.length + ' cambios deshechos y ' + r.errores.length + ' errores.');
}

/** Deshace todos los lotes de la última limpieza, aunque hayan sido decenas de ejecuciones. */
function deshacerLimpieza() {
  const filas = leerFilas_('Registro').filter((f) => f[14] && (f[13] === 'aplicada' || f[13] === 'planeada'));
  if (!filas.length) return avisar_('No hay ninguna limpieza que deshacer.');
  const id = filas[filas.length - 1][14];
  const n = filas.filter((f) => f[14] === id).length;
  if (!confirmar_('Se van a deshacer los ' + n + ' cambios de la última limpieza: se quitan las etiquetas y lo archivado vuelve a Recibidos. ¿Continuar?')) return;
  const ocupado = conCandado_(() => {
    detenerLimpieza_();
    borrarActivadores_(['continuarDeshacer']);
    PropertiesService.getScriptProperties().setProperty('DESHACER_LIMPIEZA', id);
    ScriptApp.newTrigger('continuarDeshacer').timeBased().everyMinutes(5).create();
  });
  if (ocupado) return avisar_(ocupado + ' Espera unos minutos y vuelve a intentarlo.');
  const r = continuarDeshacer();
  if (typeof r === 'string') return avisar_('El deshacer empieza en unos 5 minutos y sigue solo hasta terminar.');
  avisar_(r.hechos.length + ' cambios deshechos y ' + r.errores.length + ' errores.' +
    (r.quedan ? ' Faltan ' + r.quedan + ': sigue solo cada 5 minutos y puedes cerrar la hoja.' : ''));
}

function pausarHorario() {
  borrarActivadores_(['ejecutar', 'enviarResumen']);
  detenerLimpieza_();
  avisar_('Ejecución automática en pausa.');
}

function borrarActivadores_(funciones) {
  ScriptApp.getProjectTriggers().forEach((t) => {
    if (funciones.includes(t.getHandlerFunction())) ScriptApp.deleteTrigger(t);
  });
}

function activarHorario() {
  borrarActivadores_(['ejecutar', 'enviarResumen']);
  ScriptApp.newTrigger('ejecutar').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('enviarResumen').timeBased().everyDays(1).atHour(leerConfig_().horaResumen).create();
  avisar_('Tamiz se ejecutará cada hora y enviará el resumen diario.');
}

function guardarClaveApi() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Clave de la API', 'Pega la clave de esta cuenta. Se guarda en las propiedades del script, no en la hoja.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK || r.getResponseText().trim().length < 32) return avisar_('No se guardó: la clave debe tener al menos 32 caracteres.');
  const props = PropertiesService.getScriptProperties();
  const anterior = props.getProperty('API_CLAVE');
  props.setProperty('API_CLAVE', r.getResponseText().trim());
  const cfg = leerConfig_();
  if (!cfg.usarApi) return avisar_('Clave guardada. Se comprobará cuando completes USAR_API, API_URL y CUENTA en la pestaña Config.');
  try {
    llamarApi_(cfg, 'GET', '/v1/sync');
    avisar_('Clave guardada y comprobada: el servicio la reconoce.');
  } catch (e) {
    if (!e.claveRechazada) return avisar_('Clave guardada, pero no se pudo comprobar. ' + e.message);
    if (anterior) props.setProperty('API_CLAVE', anterior);
    else props.deleteProperty('API_CLAVE');
    avisar_('No se guardó. ' + e.message + ' Cópiala completa: puede empezar o terminar con un guion.');
  }
}

function crearBorradoresDesdeMenu() {
  avisar_(crearBorradores());
}
