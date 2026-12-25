// Imitación mínima de los servicios de Google para probar el flujo completo en Node.
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function crearEntorno(correos, opciones = {}) {
  const YO = 'camilo@gmail.example';
  const fallos = { aplicar: new Set() };
  const etiquetas = {};
  const llamadas = [];
  const enviados = [];
  const props = {};
  const activadores = [];
  const crearEtiqueta = (n) => (etiquetas[n] = etiquetas[n] || {
    getName: () => n,
    addToThreads: (hs) => hs.forEach((h) => h._et.add(n)), removeFromThreads: (hs) => hs.forEach((h) => h._et.delete(n)),
    getThreads: (d, c) => hilos.filter((h) => h._et.has(n)).slice(d, d + c) });
  const mensaje = (m) => ({
    getFrom: () => m.de, getSubject: () => m.asunto, getPlainBody: () => m.cuerpo, isDraft: () => false,
    getAttachments: () => m.adjuntos || [], getDate: () => new Date(m._fecha || Date.now()), isUnread: () => !!m.sinLeer,
    getHeader: (n) => (n === 'List-Unsubscribe' ? m.baja || '' : ''),
  });
  const crearHilo = (c, i) => {
    const h = {
      _mensajes: [c], _et: new Set(), _bandeja: true, _fecha: Date.now() - (i + 1) * 60000, _estrella: !!c.estrella, _borradores: [],
      getId: () => 'hilo' + c.id,
      getMessages: () => h._mensajes.map(mensaje),
      getLastMessageDate: () => new Date(h._fecha),
      getFirstMessageSubject: () => h._mensajes[0].asunto,
      hasStarredMessages: () => h._estrella,
      isInInbox: () => h._bandeja,
      getLabels: () => [...h._et].map(crearEtiqueta),
      addLabel: (e) => { if (fallos.aplicar.has(h.getId())) throw new Error('Gmail falló'); h._et.add(e.getName()); },
      removeLabel: (e) => { h._et.delete(e.getName()); },
      moveToArchive: () => { h._bandeja = false; },
      moveToInbox: () => { h._bandeja = true; },
      createDraftReply: (t) => { h._borradores.push(t); },
    };
    return h;
  };
  const hilos = correos.map(crearHilo);

  // Anota lo que se llama y permite encadenar, solo con métodos que existen en Apps Script.
  const encadenar = (metodos, notas = {}) => {
    const x = { _notas: notas };
    metodos.forEach((m) => { x[m] = (...a) => { notas[m] = a; return x; }; });
    return x;
  };
  const DISENO = ['setFontFamily', 'setFontSize', 'setVerticalAlignment', 'setFontWeight', 'setFontColor', 'setWrapStrategy', 'setWrap',
    'setNumberFormat', 'setHorizontalAlignment', 'setDataValidation', 'setBorder'];
  const constructor = (metodos) => {
    const x = encadenar(metodos);
    x.build = () => x._notas;
    return x;
  };
  const libro = {};
  const hoja = () => {
    const d = [];
    let filasMax = 1000;
    let columnasMax = 26;
    const estilos = {};
    return {
      _estilos: estilos, _hoja: {},
      getMaxColumns: () => columnasMax, deleteColumns: (_, n) => { columnasMax -= n; }, insertColumnsAfter: (_, n) => { columnasMax += n; }, hideColumns() {},
      setTabColor(c) { this._hoja.color = c; }, setHiddenGridlines() {}, setColumnWidth(c) { if (c > columnasMax) throw new Error('Columna fuera de la hoja'); },
      setConditionalFormatRules(r) { this._hoja.reglas = r; },
      _d: d, getLastRow: () => d.length, setFrozenRows() {},
      getMaxRows: () => filasMax, insertRowsAfter: (_, n) => { filasMax += n; },
      getRange: (f, c, nf, nc) => ({
        ...encadenar(DISENO, (estilos[[f, c, nf, nc]] = estilos[[f, c, nf, nc]] || {})),
        applyRowBanding: () => encadenar(['setHeaderRowColor', 'setFirstRowColor', 'setSecondRowColor']),
        getValues: () => Array.from({ length: nf }, (_, i) => Array.from({ length: nc }, (_, j) => (d[f - 1 + i] || [])[c - 1 + j] ?? '')),
        setValues: (v) => {
          if (f - 1 + nf > filasMax) throw new Error('Fuera de las dimensiones de la hoja');
          if (v.length !== nf || v.some((x) => x.length !== nc)) throw new Error('Tamaño de rango incorrecto');
          v.forEach((fila, i) => {
            const r = (d[f - 1 + i] = d[f - 1 + i] || []);
            fila.forEach((x, j) => {
              if (typeof x === 'string' && x.startsWith('=')) throw new Error('Se escribió una fórmula');
              r[c - 1 + j] = typeof x === 'string' ? x.replace(/^'/, '') : x;
            });
          });
        },
        copyTo() {},
        clearContent: () => { d.splice(f - 1, nf); },
      }),
    };
  };

  const elementos = [];
  const menu = () => {
    const m = { addItem: (t, f) => { elementos.push([t, f]); return m; }, addSeparator: () => m, addSubMenu: () => m, addToUi() {} };
    return m;
  };
  const preguntas = [];
  const avisos = [];
  const quejas = [];
  const g = {
    console: { ...console, warn: (t) => quejas.push(t) }, URL,
    SpreadsheetApp: {
      getUi: () => ({
        ButtonSet: { OK: 1, OK_CANCEL: 2, YES_NO: 3 }, Button: { OK: 'ok', YES: 'si' },
        alert: (_, texto) => { avisos.push(texto); return 'si'; },
        prompt: (titulo) => { preguntas.push(titulo); return { getSelectedButton: () => 'ok', getResponseText: () => opciones.respuesta ?? '' }; },
        createMenu: () => menu(),
      }),
      flush() {},
      WrapStrategy: { CLIP: 'CLIP' }, BorderStyle: { SOLID: 'SOLID' },
      newDataValidation: () => constructor(['requireValueInList', 'setAllowInvalid']),
      newConditionalFormatRule: () => constructor(['whenTextEqualTo', 'whenNumberGreaterThan', 'setBackground', 'setFontColor', 'setBold', 'setRanges']),
      getActive: () => ({ toast() {}, getSheetByName: (n) => libro[n] || null, insertSheet: (n) => (libro[n] = hoja()) }),
    },
    GmailApp: {
      getInboxThreads: (d, n) => hilos.filter((h) => h._bandeja).slice(d, d + n),
      search: (q, d, n) => {
        llamadas.push(q);
        const de = (q.match(/from:(\S+)/) || [])[1];
        const [, desde, hasta] = q.match(/after:(\d+) before:(\d+)/) || [];
        return hilos.filter((h) => (de ? h._mensajes[0].de.includes(de) : desde ? h._fecha > desde * 1000 && h._fecha <= hasta * 1000 : h._bandeja)).slice(d, d + n);
      },
      getMessagesForThreads: (hs) => hs.map((h) => h.getMessages()),
      getThreadById: (id) => hilos.find((h) => h.getId() === id) || null,
      getUserLabelByName: (n) => etiquetas[n] || null,
      createLabel: crearEtiqueta,
    },
    Session: { getEffectiveUser: () => ({ getEmail: () => YO }), getScriptTimeZone: () => 'America/Bogota' },
    LockService: { getScriptLock: () => ({ tryLock: () => !opciones.ocupado, releaseLock() {} }) },
    PropertiesService: { getScriptProperties: () => ({ getProperty: (k) => props[k] ?? null, setProperty: (k, v) => { props[k] = v; }, deleteProperty: (k) => { delete props[k]; } }) },
    Utilities: {
      Charset: { UTF_8: 'utf8' }, getUuid: () => crypto.randomUUID(), sleep() {},
      formatDate: (d) => d.toISOString(),
      base64Decode: (t) => [...Buffer.from(t, 'base64')], newBlob: (b) => ({ getDataAsString: () => Buffer.from(b).toString('utf8') }),
      // Google devuelve bytes con signo.
      computeHmacSha256Signature: (t, k) => [...crypto.createHmac('sha256', k).update(t, 'utf8').digest()].map((b) => (b > 127 ? b - 256 : b)),
    },
    MailApp: { sendEmail: (m) => enviados.push(m) },
    UrlFetchApp: {
      fetch: (url, op) => {
        const r = opciones.api ? opciones.api(url, op) : { codigo: 500, datos: {} };
        return { getResponseCode: () => r.codigo, getContentText: () => (r.texto ?? JSON.stringify(r.datos)) };
      },
    },
    ScriptApp: {
      newTrigger: (f) => {
        const t = { getHandlerFunction: () => f };
        ['timeBased', 'everyMinutes', 'everyHours', 'everyDays', 'atHour'].forEach((m) => { t[m] = () => t; });
        t.create = () => { activadores.push(t); return t; };
        return t;
      },
      getProjectTriggers: () => [...activadores], deleteTrigger: (t) => activadores.splice(activadores.indexOf(t), 1),
    },
  };
  vm.createContext(g);
  const codigo = fs.readFileSync(path.join(__dirname, '..', 'dist', 'Tamiz.js'), 'utf8');
  vm.runInContext(codigo + '\nthis.CATEGORIAS = CATEGORIAS; this.REGLAS = REGLAS;', g);
  const configurar = (k, v) => g.cambiarConfig_(k, v);
  const foto = () => JSON.stringify(hilos.map((h) => [h.getId(), h._bandeja, [...h._et].sort()]));
  const filas = (n) => (libro[n] ? libro[n]._d.slice(1) : []);
  return { g, hilos, configurar, foto, filas, props, enviados, fallos, llamadas, avisos, quejas, libro, activadores, elementos, preguntas };
}

const CORREOS = JSON.parse(fs.readFileSync(path.join(__dirname, '..', '..', 'datos', 'correos_prueba.json'), 'utf8'));
module.exports = { crearEntorno, CORREOS };
