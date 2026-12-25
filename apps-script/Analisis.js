/**
 * Análisis del correo: propone categorías y muestra a qué listas estás suscrito.
 * Solo lee. De aquí salen dominios y asuntos enmascarados; lo sensible y las
 * direcciones se quedan en Google.
 */

const VENTANAS = [[0, 30], [30, 90], [90, 180], [180, 365]]; // Días hacia atrás: así no manda solo la última semana.
const MAX_MUESTRA = 1000;
const MAX_GRUPOS = 105;
const GRUPOS_POR_PETICION = 35;
const MINIMO_POR_CATEGORIA = 3;
const MAX_NUEVAS = 8;

function analizarCorreo() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Analizar mi correo',
    '¿Cuántos correos analizo? Se toman de distintas fechas del último año. Con 300 suele bastar; el máximo es ' + MAX_MUESTRA + '.\n\n' +
    'No cambia nada en tu correo. Tarda de uno a cinco minutos.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const n = leerCantidad_(r.getResponseText());
  if (!n) return avisar_('No empezó. Escribe un número, por ejemplo 300.');
  avisar_(conCandado_(() => analizar_(Math.min(n, MAX_MUESTRA))));
}

function analizar_(cantidad) {
  const cfg = leerConfig_();
  const ctx = { limite: Date.now() + LIMITE_MS };
  alCambiarCategorias_();
  progreso_('Leyendo remitentes y asuntos…');
  const correos = reunirMuestra_(cantidad, Date.now() + LIMITE_MS / 2);
  if (!correos.length) return 'No encontré correos del último año para analizar.';
  const grupos = agrupar_(correos, cfg);
  const partes = [correos.length + ' correos analizados, de ' + Object.keys(grupos).length + ' remitentes.'];
  if (cfg.usarApi) {
    try {
      partes.push(sugerir_(Object.values(grupos), cfg, ctx));
    } catch (e) {
      partes.push('No se pudieron sugerir categorías: ' + e.message + ' Vuelve a intentarlo en unos minutos.');
    }
  } else {
    partes.push('Para sugerir categorías hace falta la IA: usa Conectar con el servicio.');
  }
  progreso_('Buscando suscripciones…');
  const s = listarSuscripciones_(Object.values(grupos), cfg, ctx);
  partes.push(s ? s + ' suscripciones en la pestaña Suscripciones.' : 'No encontré suscripciones.');
  return partes.join('\n\n');
}

function progreso_(texto) {
  SpreadsheetApp.getActive().toast(texto, 'Tamiz', 60);
}

/** Reparte la cantidad entre las ventanas; lo que falte en una pasa a la siguiente. */
function reunirMuestra_(cantidad, limite) {
  const yo = String(Session.getEffectiveUser().getEmail()).toLowerCase();
  const ahora = Math.floor(Date.now() / 1000);
  const salida = [];
  VENTANAS.forEach((v, i) => {
    let faltan = Math.ceil((cantidad - salida.length) / (VENTANAS.length - i));
    const consulta = '-in:sent -in:drafts -in:chats after:' + (ahora - v[1] * 86400) + ' before:' + (ahora - v[0] * 86400);
    for (let desde = 0; faltan > 0 && Date.now() < limite; desde += 100) {
      const hilos = GmailApp.search(consulta, desde, Math.min(faltan, 100));
      if (!hilos.length) break;
      GmailApp.getMessagesForThreads(hilos).forEach((mensajes) => {
        const m = mensajes.filter((x) => !x.isDraft() && direccionDe(x.getFrom()) !== yo).pop();
        if (!m) return;
        const de = m.getFrom();
        salida.push({ de: de, direccion: direccionDe(de), dominio: dominioDe(de), asunto: m.getSubject() || '', fecha: m.getDate(), leido: !m.isUnread(), mensaje: m });
      });
      faltan -= hilos.length;
    }
  });
  return salida;
}

/** Un grupo por dirección. Las personas con correo gratuito forman un solo grupo por dominio. */
function agrupar_(correos, cfg) {
  const grupos = {};
  correos.forEach((c) => {
    if (!c.direccion) return;
    const personal = CORREO_PERSONAL.includes(c.dominio);
    const g = grupos[personal ? c.dominio : c.direccion] = grupos[personal ? c.dominio : c.direccion] ||
      { de: c.de, direccion: c.direccion, dominio: c.dominio, personal: personal, n: 0, leidos: 0, sensibles: 0, regla: {}, asuntos: [], ultimo: c.fecha, mensaje: c.mensaje };
    g.n++;
    if (c.leido) g.leidos++;
    if (c.fecha >= g.ultimo) { g.ultimo = c.fecha; g.mensaje = c.mensaje; g.de = c.de; }
    const correo = { de: c.de, dominio: c.dominio, asunto: c.asunto, texto: '' };
    if (detectarSensible(correo)) { g.sensibles++; return; }
    const regla = clasificarPorReglas(correo, cfg.reglas);
    if (regla) g.regla[regla.category] = (g.regla[regla.category] || 0) + 1;
    // De una persona no salen ni los asuntos: su grupo se cuenta aquí.
    if (!cfg.enviarPersonales && mensajePersonal(correo)) { g.personas = (g.personas || 0) + 1; return; }
    if (g.asuntos.length >= 3) return;
    const envio = prepararParaApi(correo, cfg.misNombres);
    const asunto = envio.subject.slice(0, 120);
    if (!envio.problema && asunto && !g.asuntos.includes(asunto)) g.asuntos.push(asunto);
  });
  return grupos;
}

function sugerir_(todos, cfg, ctx) {
  // Los grupos con algo sensible no salen: ni su dominio.
  const visibles = todos.filter((g) => !g.sensibles && (g.asuntos.length || g.personas)).sort((a, b) => b.n - a.n);
  const personas = CATEGORIAS_EXTRA.find((c) => c.id === 'personas');
  const suya = categoriaActiva('personas') || personas;
  visibles.forEach((g) => { if (!g.asuntos.length) g.va = suya.nombre; });
  // Si esta cuenta no tiene Personas y le escriben, se sugiere sin preguntar a la IA.
  const propias = !categoriaActiva('personas') && visibles.some((g) => g.va === suya.nombre) ?
    [{ name: personas.nombre, description: personas.descripcion, priority: personas.prioridad }] : [];
  // Lo que las reglas ya resuelven siempre igual tampoco: se cuenta aquí.
  visibles.forEach((g) => {
    const r = Object.keys(g.regla);
    if (r.length === 1 && g.regla[r[0]] === g.n) g.va = categoriaPorId(r[0]).nombre;
  });
  const grupos = visibles.filter((g) => !g.va).slice(0, MAX_GRUPOS);
  const activas = CATEGORIAS.filter((c) => c.activa !== false && c.id !== 'por_revisar');
  if (!grupos.length) return escribirSugerencias_(visibles, propias, activas);
  const lotes = [];
  for (let i = 0; i < grupos.length; i += GRUPOS_POR_PETICION) {
    lotes.push(grupos.slice(i, i + GRUPOS_POR_PETICION).map((g, j) => ({ id: i + j, domain: g.dominio, count: g.n, subjects: g.asuntos })));
  }
  const ficha = (c) => ({ name: c.nombre, description: c.descripcion, priority: c.prioridad });
  const sinUsar = categoriasSinUsar_().map(ficha);
  let nuevas = [];
  const pedir = (cuerpo) => {
    if (!hayTiempo_(ctx)) throw new Error('se acabó el tiempo. Prueba con menos correos.');
    return llamarApi_(cfg, 'POST', '/v1/suggest', cuerpo, ctx.limite);
  };
  lotes.forEach((lote, i) => {
    progreso_('La IA propone categorías: parte ' + (i + 1) + ' de ' + lotes.length + '…');
    nuevas = pedir({ stage: 'propose', groups: lote, categories: activas.map(ficha), draft: nuevas, library: sinUsar, limit: MAX_NUEVAS }).categories || [];
  });
  const opciones = activas.filter((c) => !c.solo_reglas).map(ficha).concat(nuevas);
  lotes.forEach((lote, i) => {
    progreso_('Comprobando a cuántos correos sirven: parte ' + (i + 1) + ' de ' + lotes.length + '…');
    (pedir({ stage: 'assign', groups: lote, categories: opciones }).assignments || []).forEach((a) => { if (grupos[a.id]) grupos[a.id].va = a.name; });
  });
  const otras = nuevas.filter((c) => !propias.some((p) => normalizar(p.name) === normalizar(c.name)));
  return escribirSugerencias_(visibles.filter((g) => g.va || grupos.includes(g)), propias.concat(otras), activas);
}

/** Dominios que siempre van a la misma categoría: pueden ser una regla y ahorrar la IA. */
function dominiosClaros_(grupos, nombre, conRegla) {
  const por = {};
  grupos.forEach((g) => {
    const x = por[g.dominio] = por[g.dominio] || { n: 0, va: {}, sabe: false };
    x.n += g.n;
    x.va[g.va || ''] = true;
    if (Object.keys(g.regla).length) x.sabe = true;
  });
  return Object.keys(por).filter((d) => por[d].n >= MINIMO_POR_CATEGORIA && Object.keys(por[d].va).length === 1 && por[d].va[nombre] &&
    !por[d].sabe && !CORREO_PERSONAL.includes(d) && !conRegla.includes(d));
}

function escribirSugerencias_(grupos, nuevas, activas) {
  const conRegla = leerFilas_('Reglas').map((f) => String(f[0]).toLowerCase().trim());
  const total = grupos.length && grupos.reduce((s, g) => s + g.n, 0);
  const contar = (nombre) => grupos.filter((g) => g.va === nombre);
  const suma = (gs) => gs.reduce((s, g) => s + g.n, 0);
  const ejemplos = (gs) => gs.slice(0, 5).map((g) => (g.personal ? g.dominio : g.direccion) + ' (' + g.n + ')').join('\n');
  // Una categoría con muy pocos correos estorba más de lo que ordena.
  const utiles = nuevas.filter((c) => suma(contar(c.name)) >= MINIMO_POR_CATEGORIA);
  const filas = utiles.map((c) => ['Agregar', limpiarNombre_(c.name), c.description, PRIORIDADES[c.priority] || PRIORIDADES.media, ARCHIVAR.nunca, '',
    suma(contar(c.name)), ejemplos(contar(c.name)), dominiosClaros_(grupos, c.name, conRegla).join(', ')]).sort((a, b) => b[6] - a[6]);
  const yaHay = activas.filter((c) => !c.solo_reglas).map((c) => [c, c.archivar ? '' : dominiosClaros_(grupos, c.nombre, conRegla).join(', ')]).map(([c, dominios]) => [
    dominios ? 'Solo reglas' : 'Ya la tienes', c.nombre, c.descripcion, PRIORIDADES[c.prioridad],
    ARCHIVAR[c.archivar ? c.dias || 'ya' : 'nunca'], '', suma(contar(c.nombre)), ejemplos(contar(c.nombre)), dominios]).sort((a, b) => b[6] - a[6]);
  vaciar_('Sugerencias');
  agregarFilas_('Sugerencias', filas.concat(yaHay));
  const caben = suma(grupos.filter((g) => g.va && (utiles.some((c) => c.name === g.va) || activas.some((c) => c.nombre === g.va))));
  const conReglas = yaHay.filter((f) => f[8]).length;
  const vacias = yaHay.filter((f) => !f[6]).map((f) => f[1]);
  return (filas.length ? filas.length + ' categorías nuevas sugeridas: ' + filas.map((f) => f[1] + ' (' + f[6] + ')').join(', ') + '.\n' +
      'Revísalas en la pestaña Sugerencias: puedes cambiarles el nombre, unirlas o descartarlas. Después elige Categorías > Aplicar las sugerencias.' : 'Tus categorías ya cubren lo que recibes: no sugiero ninguna nueva.') +
    '\n\nCon ellas encaja el ' + Math.round(caben / (total || 1) * 100) + ' % de los correos comparados; el resto iría a Por revisar o lo decidiría cada mensaje.' +
    (conReglas ? '\n\nTambién hay reglas por dominio para ' + conReglas + ' categorías que ya tienes: evitan usar la IA con esos remitentes.' : '') +
    (vacias.length ? '\n\nNo encontré correos para: ' + vacias.join(', ') + '. Puedes desactivarlas.' : '');
}

function vaciar_(nombre) {
  const h = hoja_(nombre);
  if (h.getLastRow() > 1) h.getRange(2, 1, h.getLastRow() - 1, HOJAS[nombre].length).clearContent();
}

/** Pasa a Categorias y Reglas lo que la persona dejó aprobado. */
function aplicarSugerencias() {
  const filas = leerFilas_('Sugerencias');
  const quiere = (f) => normalizar(f[0]);
  const elegidas = filas.map((f, i) => ({ f: f, i: i })).filter((x) => ['agregar', 'unir', 'solo reglas'].includes(quiere(x.f)) && limpiarNombre_(x.f[1]));
  if (!elegidas.length) return avisar_('No hay sugerencias por aplicar. Usa primero Categorías > Analizar mi correo.');
  usarCategorias_();
  const buscar = (nombre) => CATEGORIAS.find((c) => normalizar(c.nombre) === normalizar(limpiarNombre_(nombre)));
  const sinDestino = elegidas.filter((x) => quiere(x.f) === 'unir' && (buscar(x.f[5]) || { activa: false }).activa === false);
  if (sinDestino.length) return avisar_('Falta elegir “Unir con” para: ' + sinDestino.map((x) => x.f[1]).join(', ') + '. No se aplicó nada.');
  const nuevas = elegidas.filter((x) => quiere(x.f) === 'agregar' && !(buscar(x.f[1]) || {}).fila);
  const apagadas = elegidas.filter((x) => quiere(x.f) === 'agregar' && (buscar(x.f[1]) || {}).activa === false);
  if (CATEGORIAS.length + nuevas.length > MAX_CATEGORIAS) return avisar_('Quedarían más de ' + MAX_CATEGORIAS + ' categorías. Une o descarta algunas.');
  if (!confirmar_('Se agregan ' + (nuevas.length + apagadas.length) + ' categorías nuevas y las reglas por dominio de la pestaña Sugerencias. Todavía no se mueve ningún correo. ¿Continuar?')) return;

  agregarFilas_('Categorias', nuevas.map((x) => {
    const prioridad = claveDe_(PRIORIDADES, x.f[3], 'media');
    // Una conocida conserva su identificador: así funcionan sus reglas y el seguimiento de postulaciones.
    const conocida = CATEGORIAS_BASE.concat(CATEGORIAS_EXTRA).find((c) => normalizar(c.nombre) === normalizar(limpiarNombre_(x.f[1])) && !categoriaPorId(c.id));
    const f = conocida ? filaDeCategoria_(conocida) :
      [limpiarNombre_(x.f[1]), x.f[2], '', '', RESUMEN[prioridad === 'alta' ? 'lista' : 'cantidad'], 'NO', DECIDE.ia, 'SI', ''];
    f[2] = PRIORIDADES[prioridad];
    f[3] = ARCHIVAR[claveDe_(ARCHIVAR, x.f[4], 'nunca')];
    return f;
  }));
  apagadas.forEach((x) => {
    const c = buscar(x.f[1]);
    hoja_('Categorias').getRange(c.fila, 3, 1, 2).setValues([[PRIORIDADES[claveDe_(PRIORIDADES, x.f[3], 'media')], ARCHIVAR[claveDe_(ARCHIVAR, x.f[4], 'nunca')]]]);
    hoja_('Categorias').getRange(c.fila, 8, 1, 1).setValues([['SI']]);
  });
  usarCategorias_();
  const conRegla = leerFilas_('Reglas').map((f) => String(f[0]).toLowerCase().trim());
  const reglas = [];
  elegidas.forEach((x) => {
    const c = buscar(quiere(x.f) === 'unir' ? x.f[5] : x.f[1]);
    lista_(x.f[8]).filter((d) => !conRegla.includes(d)).forEach((d) => {
      conRegla.push(d);
      // Una regla que archiva espera a que la persona la active.
      reglas.push([d, '', c.nombre, c.archivar ? 'NO' : 'SI']);
    });
    hoja_('Sugerencias').getRange(x.i + 2, 1, 1, 1).setValues([['Aplicada']]);
  });
  agregarFilas_('Reglas', reglas);
  alCambiarCategorias_();
  const enEspera = reglas.filter((r) => r[3] === 'NO').length;
  avisar_((nuevas.length + apagadas.length) + ' categorías nuevas y ' + reglas.length + ' reglas por dominio.' +
    (enEspera ? ' ' + enEspera + ' reglas quedaron en NO porque su categoría archiva: actívalas en la pestaña Reglas si te sirven.' : '') +
    (leerConfig_().real ? '\n\nEl modo real está activo: se usan desde la próxima ejecución. Si prefieres verlas antes, vuelve a simulación.' :
      '\n\nAhora elige 3. Ejecutar ahora para ver en la simulación cómo quedaría tu correo.'));
}

/** Listas con enlace de baja. Tamiz no se da de baja por ti: el enlace lo abre la persona. */
function listarSuscripciones_(grupos, cfg, ctx) {
  const filas = [];
  const candidatos = grupos.filter((g) => !g.personal && g.n > 1).sort((a, b) => b.n - a.n).slice(0, 60);
  for (const g of candidatos) {
    if (!hayTiempo_(ctx) || filas.length >= 40) break;
    const baja = String(g.mensaje.getHeader('List-Unsubscribe') || '');
    if (!baja) continue;
    const enlace = (baja.match(/<(https:\/\/[^<>\s"]+)>/i) || [])[1] || '';
    const mes = GmailApp.search('from:' + g.direccion + ' newer_than:30d', 0, 100).length;
    const regla = Object.keys(g.regla).sort((a, b) => g.regla[b] - g.regla[a])[0];
    filas.push([String(g.de).replace(/<[^<>]*>\s*$/, '').replace(/"/g, '').trim() || g.direccion, g.direccion, mes, Math.round(g.leidos / g.n * 100) / 100, g.ultimo,
      regla ? categoriaPorId(regla).nombre : '', enlace || 'Desde Gmail: abre el correo y toca Cancelar suscripción',
      'https://mail.google.com/mail/#search/' + encodeURIComponent('from:' + g.direccion)]);
  }
  filas.sort((a, b) => b[2] - a[2]);
  vaciar_('Suscripciones');
  agregarFilas_('Suscripciones', filas);
  return filas.length;
}
