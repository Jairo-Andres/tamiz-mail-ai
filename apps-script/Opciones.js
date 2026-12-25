/**
 * Categorías de esta cuenta. La pestaña Categorias manda: aquí se lee, se
 * corrige lo que rompería un control de seguridad y se avisa a la API.
 */

const PRIORIDADES = { alta: 'Alta', media: 'Media', baja: 'Baja' };
const ARCHIVAR = { nunca: 'Nunca', ya: 'Al llegar', 3: 'A los 3 días', 7: 'A los 7 días', 15: 'A los 15 días', 30: 'A los 30 días' };
const RESUMEN = { lista: 'Lista', cantidad: 'Solo cantidad', no: 'No' };
const DECIDE = { ia: 'Reglas e IA', reglas: 'Solo reglas' };
const FIJAS = ['seguridad_cuentas', 'salud', 'por_revisar']; // No se quitan ni archivan.
const MAX_CATEGORIAS = 40;

const claveDe_ = (opciones, texto, defecto) => {
  const t = normalizar(texto);
  return Object.keys(opciones).find((k) => normalizar(opciones[k]) === t) || defecto;
};

function filaDeCategoria_(c) {
  const resumen = c.resumen || (c.prioridad === 'alta' ? 'lista' : 'cantidad');
  return [c.nombre, c.descripcion, PRIORIDADES[c.prioridad], ARCHIVAR[c.archivar ? c.dias || 'ya' : 'nunca'], RESUMEN[resumen],
    c.recordar ? 'SI' : 'NO', c.solo_reglas ? DECIDE.reglas : DECIDE.ia, c.activa === false ? 'NO' : 'SI', c.id];
}

/** Sirve como etiqueta de Gmail: “/” crearía otra etiqueta dentro y la coma separa listas en el Registro. */
function limpiarNombre_(texto) {
  return String(texto || '').replace(/[/,\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60).trim();
}

function crearId_(nombre, usados) {
  const base = normalizar(nombre).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 34).replace(/_+$/, '');
  const raiz = base.length > 1 && base !== 'no_se' ? base : 'categoria';
  let id = raiz;
  for (let n = 2; usados.includes(id); n++) id = raiz + '_' + n;
  return id;
}

/** De las filas de la hoja a categorías válidas. No escribe nada. */
function interpretarCategorias_(filas) {
  const lista = [];
  const problemas = [];
  const ids = filas.map((f) => String(f[8] || '').trim()).filter(String);
  const vistos = {};
  filas.forEach((f, i) => {
    const nombre = limpiarNombre_(f[0]);
    if (!nombre) return;
    let id = String(f[8] || '').trim();
    if (!/^[a-z0-9_]{2,40}$/.test(id) || lista.some((c) => c.id === id)) {
      id = crearId_(nombre, ids);
      ids.push(id);
    }
    if (vistos[normalizar(nombre)]) {
      problemas.push('“' + nombre + '” está repetida; se usa solo la primera');
      return;
    }
    if (lista.length >= MAX_CATEGORIAS) {
      if (lista.length === MAX_CATEGORIAS && !problemas.some((p) => p.startsWith('Hay más'))) problemas.push('Hay más de ' + MAX_CATEGORIAS + '; sobran las últimas');
      return;
    }
    vistos[normalizar(nombre)] = true;
    const fija = FIJAS.includes(id);
    const archivar = fija ? 'nunca' : claveDe_(ARCHIVAR, f[3], 'nunca');
    const prioridad = claveDe_(PRIORIDADES, f[2], 'media');
    lista.push({
      id: id, nombre: nombre, descripcion: String(f[1] || '').replace(/\s+/g, ' ').trim().slice(0, 300), prioridad: prioridad,
      archivar: archivar !== 'nunca', dias: Number(archivar) || 0,
      resumen: claveDe_(RESUMEN, f[4], prioridad === 'alta' ? 'lista' : 'cantidad'), recordar: normalizar(f[5]) === 'si',
      solo_reglas: id === 'por_revisar' ? false : fija || claveDe_(DECIDE, f[6], 'ia') === 'reglas',
      activa: fija || normalizar(f[7]) !== 'no', fila: i + 2,
    });
  });
  FIJAS.filter((id) => !lista.some((c) => c.id === id)).forEach((id) => {
    const base = Object.assign({ dias: 0, activa: true, nueva: true }, CATEGORIAS_BASE.find((c) => c.id === id));
    // Si alguien llamó igual a otra categoría, la fija se distingue.
    if (vistos[normalizar(base.nombre)]) base.nombre += ' (Tamiz)';
    lista.push(Object.assign({ resumen: 'lista', recordar: false }, base));
  });
  return { lista: lista, problemas: problemas };
}

/** Carga las categorías de la hoja en CATEGORIAS y completa los identificadores que falten. */
function usarCategorias_() {
  const filas = leerFilas_('Categorias');
  const r = interpretarCategorias_(filas);
  r.lista.filter((c) => c.fila && String(filas[c.fila - 2][8]).trim() !== c.id)
    .forEach((c) => hoja_('Categorias').getRange(c.fila, 9, 1, 1).setValues([[c.id]]));
  agregarFilas_('Categorias', r.lista.filter((c) => c.nueva).map(filaDeCategoria_));
  CATEGORIAS = r.lista;
  return r;
}

/** Acepta el nombre que se ve en la hoja, uno anterior o el identificador. */
function idDeCategoria_(texto) {
  const t = normalizar(texto);
  const c = CATEGORIAS.find((x) => x.id === String(texto).trim()) || CATEGORIAS.find((x) => normalizar(x.nombre) === t);
  return c ? c.id : etiquetasUsadas_()[String(texto).trim()] || String(texto).trim();
}

function versionCategorias_() {
  const texto = JSON.stringify(CATEGORIAS.map((c) => [c.id, c.nombre, c.descripcion, c.prioridad, c.archivar, c.solo_reglas, c.activa !== false]));
  return hmac_(texto, 'version').slice(0, 32);
}

/** La API solo recibe las categorías cuando son distintas de las que ya tiene. */
function enviarCategorias_(cfg, versionApi) {
  const version = versionCategorias_();
  if (versionApi === version) return false;
  llamarApi_(cfg, 'PUT', '/v1/categories', {
    version: version,
    categories: CATEGORIAS.map((c) => ({
      id: c.id, nombre: c.nombre, descripcion: c.descripcion, archivar: c.archivar, prioridad: c.prioridad,
      solo_reglas: c.solo_reglas, activa: c.activa !== false,
    })),
  });
  return true;
}

/** Nombres de etiqueta que Tamiz ha usado y a qué categoría pertenecen: {nombre: id}. */
function etiquetasUsadas_() {
  return JSON.parse(PropertiesService.getScriptProperties().getProperty('ETIQUETAS') || '{}');
}

/** Si la categoría cambió de nombre, el nombre que tiene ahora. */
function nombreActual_(nombre) {
  if (CATEGORIAS.some((c) => c.nombre === nombre)) return nombre;
  const c = categoriaPorId(etiquetasUsadas_()[nombre]);
  return c ? c.nombre : nombre;
}

/** Pone al día lo que depende de las categorías: listas desplegables, colores y nombres usados. */
function alCambiarCategorias_() {
  const props = PropertiesService.getScriptProperties();
  const huella = hmac_(JSON.stringify(CATEGORIAS.map((c) => [c.id, c.nombre, c.prioridad, c.activa])), 'version').slice(0, 16);
  if (props.getProperty('CATEGORIAS_VISTAS') === huella) return;
  const usadas = etiquetasUsadas_();
  CATEGORIAS.forEach((c) => { usadas[c.nombre] = c.id; });
  props.setProperty('ETIQUETAS', JSON.stringify(usadas));
  try {
    ponerListas_();
  } catch (e) {
    console.warn('No se pudieron actualizar las listas: ' + e.message);
  }
  props.setProperty('CATEGORIAS_VISTAS', huella);
}

/** Trabajo de fondo en modo real: mover etiquetas renombradas y archivar lo que ya cumplió su plazo. */
function mantenerCategorias_(ctx) {
  const props = PropertiesService.getScriptProperties();
  try {
    moverEtiquetas_(ctx);
    const hoy = new Date().toDateString();
    if (props.getProperty('DIA_ARCHIVO') !== hoy && archivarVencidos_(ctx)) props.setProperty('DIA_ARCHIVO', hoy);
  } catch (e) {
    ctx.errores.push('Categorias: ' + String(e && e.message || e));
  }
}

/** Al renombrar una categoría, los correos que ya tenían la etiqueta anterior pasan a la nueva. */
function moverEtiquetas_(ctx) {
  const usadas = etiquetasUsadas_();
  Object.keys(usadas).filter((n) => !CATEGORIAS.some((c) => c.nombre === n) && categoriaPorId(usadas[n])).forEach((viejo) => {
    const etiqueta = GmailApp.getUserLabelByName(PREFIJO + viejo);
    if (!etiqueta) return;
    const nueva = etiqueta_(categoriaPorId(usadas[viejo]).nombre, ctx.etiquetas);
    while (hayTiempo_(ctx)) {
      const hilos = etiqueta.getThreads(0, 100);
      if (!hilos.length) return;
      nueva.addToThreads(hilos);
      etiqueta.removeFromThreads(hilos);
    }
  });
}

const MARGEN_ARCHIVO = 15; // Días que se sigue intentando después del plazo.

/** Archiva lo que ya pasó sus días en la bandeja. Queda en el Registro y se puede deshacer. */
function archivarVencidos_(ctx) {
  if (!CATEGORIAS.some((c) => c.dias && c.activa !== false)) return true;
  const dia = 24 * 60 * 60 * 1000;
  const vistos = {};
  const listos = [];
  const filas = leerFilas_('Registro');
  for (let i = filas.length - 1; i >= 0; i--) {
    const f = filas[i];
    if (vistos[f[2]]) continue;
    vistos[f[2]] = true;
    const c = categoriaActiva(f[6]);
    const e = ctx.estado[f[2]];
    if (!c || !c.archivar || !c.dias || f[12] === 'SI' || f[13] !== 'aplicada' || !e || e.situacion !== 'lista') continue;
    const edad = (Date.now() - new Date(f[0]).getTime()) / dia;
    if (edad < c.dias || edad > c.dias + MARGEN_ARCHIVO) continue;
    if (!hayTiempo_(ctx) || listos.length >= 200) break;
    const hilo = GmailApp.getThreadById(f[2]);
    // Con un mensaje nuevo, el plazo empieza otra vez.
    if (!hilo || !hilo.isInInbox() || hilo.getLastMessageDate().getTime() > e.fecha) continue;
    const correo = leerHilo_(hilo, ctx.cfg);
    if (!correo || haySenalFuerte(correo) || !debeArchivar(c.id, correo, ctx.cfg.protegidos)) continue;
    listos.push({ hilo: hilo, correo: correo, desdeApi: true, decision: { category: c.id, source: 'regla', reason: 'Cumplió ' + c.dias + ' días en la bandeja', vencido: true } });
  }
  aplicarDecisiones_(listos, ctx);
  return hayTiempo_(ctx) && listos.length < 200;
}

/** Categorías conocidas que esta cuenta no usa: apagadas en la hoja o de otros perfiles. */
function categoriasSinUsar_() {
  return CATEGORIAS.filter((c) => c.activa === false)
    .concat(CATEGORIAS_BASE.concat(CATEGORIAS_EXTRA).filter((c) => !categoriaPorId(c.id) && !CATEGORIAS.some((x) => normalizar(x.nombre) === normalizar(c.nombre))));
}

function comprobarCategorias() {
  const cfg = leerConfig_();
  alCambiarCategorias_();
  let api = 'Se usarán desde la próxima ejecución.';
  if (cfg.usarApi) {
    try {
      const s = llamarApi_(cfg, 'GET', '/v1/sync');
      enviarCategorias_(cfg, s.categories_version);
      api = 'La IA ya las tiene.';
    } catch (e) {
      api = 'No se pudieron enviar a la IA todavía: ' + e.message + ' Se reintenta en la próxima ejecución.';
    }
  }
  const activas = CATEGORIAS.filter((c) => c.activa !== false);
  avisar_(activas.length + ' categorías activas, de mayor a menor prioridad:\n' + porPrioridad_(activas).map((c) =>
    '• ' + c.nombre + ' (' + PRIORIDADES[c.prioridad].toLowerCase() + '): ' + (c.archivar ? c.dias ? 'archiva a los ' + c.dias + ' días' : 'archiva al llegar' : 'se queda en la bandeja')).join('\n') +
    (cfg.problemas.length ? '\n\nRevisa esto:\n' + cfg.problemas.join('\n') : '') + '\n\n' + api);
}

function porPrioridad_(lista) {
  const orden = Object.keys(PRIORIDADES);
  return lista.map((c, i) => [c, i]).sort((a, b) => orden.indexOf(a[0].prioridad) - orden.indexOf(b[0].prioridad) || a[1] - b[1]).map((x) => x[0]);
}

/** Activa las categorías de un perfil. Las demás se desactivan, no se borran. */
function ponerPerfil_(clave) {
  const quiere = PERFILES[clave].categorias.concat(FIJAS);
  const todas = CATEGORIAS_BASE.concat(CATEGORIAS_EXTRA);
  usarCategorias_();
  CATEGORIAS.filter((c) => !c.nueva).forEach((c) => {
    hoja_('Categorias').getRange(c.fila, 8, 1, 1).setValues([[quiere.includes(c.id) ? 'SI' : 'NO']]);
  });
  const faltan = quiere.filter((id) => !CATEGORIAS.some((c) => c.id === id)).map((id) => todas.find((c) => c.id === id));
  agregarFilas_('Categorias', faltan.map(filaDeCategoria_));
  usarCategorias_();
  alCambiarCategorias_();
}

/** Devuelve la clave elegida o '' si se canceló. */
function preguntarPerfil_() {
  const ui = SpreadsheetApp.getUi();
  const claves = Object.keys(PERFILES);
  const r = ui.prompt('¿Para qué usas este correo?',
    claves.map((k, i) => (i + 1) + '. ' + PERFILES[k].nombre).join('\n') +
    '\n\nEscribe un número. Define las categorías iniciales y puedes cambiarlas cuando quieras en la pestaña Categorias.', ui.ButtonSet.OK_CANCEL);
  return r.getSelectedButton() === ui.Button.OK ? claves[Number(String(r.getResponseText()).trim()) - 1] || '' : '';
}

function elegirPerfil() {
  const clave = preguntarPerfil_();
  if (!clave) return avisar_('No cambió nada. Escribe el número de un perfil.');
  if (!confirmar_('Se activan las categorías de “' + PERFILES[clave].nombre + '”. Las que no están en ese perfil se desactivan, pero no se borran. ¿Continuar?')) return;
  ponerPerfil_(clave);
  comprobarCategorias();
}
