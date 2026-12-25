/** Hoja privada de la cuenta: configuración, estado y registro. */

const HOJAS = {
  Config: ['Clave', 'Valor', 'Qué hace'],
  Protegidos: ['Dirección o dominio', 'Nota'],
  Categorias: ['Categoría', 'Qué correos van aquí', 'Prioridad', 'Archivar', 'En el resumen', 'Recordar si no respondo', 'Quién decide', 'Activa', 'Id'],
  Reglas: ['Dominio', 'El asunto contiene', 'Categoría', 'Activa (SI/NO)'],
  Sugerencias: ['Qué hacer', 'Categoría', 'Qué correos van aquí', 'Prioridad', 'Archivar', 'Unir con', 'Correos', 'Remitentes de ejemplo', 'Reglas por dominio'],
  Suscripciones: ['Remitente', 'Dirección', 'Últimos 30 días', 'Leídos', 'Último correo', 'Categoría por reglas', 'Darte de baja', 'Ver en Gmail'],
  Postulaciones: ['Empresa', 'Cargo', 'Estado', 'Siguiente paso', 'Enviada', 'Última novedad', 'Entrevista', 'Añadir al calendario', 'Canal',
    'Abrir', 'Notas', 'Estado leído', 'Hilos'],
  Simulacion: ['Fecha', 'Remitente', 'Asunto', 'Categoría', 'Qué haría', 'Origen', 'Motivo', 'Abrir'],
  Registro: ['Fecha', 'Ejecución', 'Hilo', 'Hash', 'Remitente', 'Asunto', 'Categoría', 'Origen', 'Motivo', 'Prioridad',
    'Etiqueta puesta', 'Etiquetas quitadas', 'Archivado', 'Situación', 'Limpieza'],
  Estado: ['Hilo', 'Hash', 'Último mensaje', 'Categoría', 'Situación', 'Reintentar desde'],
  Ejecuciones: ['Ejecución', 'Inicio', 'Fin', 'Modo', 'Revisados', 'Saltados', 'Errores', 'Detalle'],
};

const CONFIG_INICIAL = [
  ['MODO', 'simulacion', 'simulacion o real. Se cambia desde el menú'],
  ['LOTE', '50', 'Hilos por ejecución'],
  ['MIS_NOMBRES', '', 'Tus nombres y apellidos separados por comas; siempre se ocultan'],
  ['INTERESES', '', 'Palabras de los empleos que buscas, separadas por comas. Vacío: todos'],
  ['EXCLUIR', 'practicante, pasante, aprendiz, practicas', 'Alertas de empleo que no entran al resumen'],
  ['RESUMEN_DIARIO', 'SI', 'Envía un resumen a tu propio correo'],
  ['HORA_RESUMEN', '7', 'Hora del resumen, de 0 a 23'],
  ['DIAS_SIN_RESPUESTA', '21', 'Días sin novedades para marcar una postulación como Sin respuesta'],
  ['DIAS_RECORDAR', '2', 'Días para recordarte un proceso que no has respondido'],
  ['USAR_API', 'NO', 'SI para consultar la API lo que las reglas no resuelven'],
  ['API_URL', '', 'Por ejemplo https://tu-servicio.onrender.com'],
  ['CUENTA', '', 'Nombre de esta cuenta en la API'],
  ['ENVIAR_PERSONALES', 'NO', 'NO: los mensajes de personas con Gmail, Hotmail y similares no van a la IA, salvo que hablen de empleo'],
  ['ENVIAR_ENLACE', 'SI', 'SI para que el panel pueda abrir el hilo en Gmail'],
  ['ADJUNTOS_PDF', 'NO', 'SI para leer con OCR de Google el texto de los PDF'],
];

function hoja_(nombre) {
  const libro = SpreadsheetApp.getActive();
  let h = libro.getSheetByName(nombre);
  if (!h) {
    h = libro.insertSheet(nombre);
    h.getRange(1, 1, 1, HOJAS[nombre].length).setValues([HOJAS[nombre]]);
    h.setFrozenRows(1);
    if (nombre === 'Config') agregarFilas_('Config', CONFIG_INICIAL);
    if (nombre === 'Categorias') agregarFilas_('Categorias', CATEGORIAS_BASE.map(filaDeCategoria_));
    try {
      darFormato_(h, nombre);
    } catch (e) {
      console.warn('No se pudo dar formato a ' + nombre + ': ' + e.message); // Sin diseño también funciona.
    }
  } else if (!COLUMNAS_AL_DIA[nombre]) {
    completarColumnas_(h, nombre);
  }
  COLUMNAS_AL_DIA[nombre] = true;
  return h;
}

const COLUMNAS_AL_DIA = {}; // Dura una ejecución.

/** Las hojas de versiones anteriores ganan las columnas nuevas, siempre al final. */
function completarColumnas_(h, nombre) {
  const titulos = HOJAS[nombre];
  const faltan = titulos.length - h.getMaxColumns();
  if (faltan > 0) h.insertColumnsAfter(h.getMaxColumns(), faltan);
  if (h.getRange(1, titulos.length, 1, 1).getValues()[0][0] === '') h.getRange(1, 1, 1, titulos.length).setValues([titulos]);
}

/** Añade las opciones nuevas a una hoja ya creada, sin tocar los valores que tiene. */
function completarConfig_() {
  const hay = leerFilas_('Config').map((f) => String(f[0]).trim());
  const nuevas = CONFIG_INICIAL.filter((c) => !hay.includes(c[0]));
  if (!nuevas.length) return;
  const primera = agregarFilas_('Config', nuevas);
  try {
    const h = hoja_('Config');
    h.getRange(primera - 1, 1, 1, 3).copyTo(h.getRange(primera, 1, nuevas.length, 3), { formatOnly: true });
  } catch (e) {
    console.warn('No se pudo dar formato a las opciones nuevas: ' + e.message);
  }
}

/** Un asunto que empieza por = no debe convertirse en fórmula. */
function celdaSegura_(v) {
  return typeof v === 'string' && /^[=+\-@\t]/.test(v) ? "'" + v : v;
}

function agregarFilas_(nombre, filas) {
  if (!filas.length) return 0;
  const h = hoja_(nombre);
  const primera = h.getLastRow() + 1;
  const faltan = primera + filas.length - 1 - h.getMaxRows();
  if (faltan > 0) h.insertRowsAfter(h.getMaxRows(), faltan + 500);
  h.getRange(primera, 1, filas.length, filas[0].length).setValues(filas.map((f) => f.map(celdaSegura_)));
  return primera;
}

function leerFilas_(nombre) {
  const h = hoja_(nombre);
  const n = h.getLastRow() - 1;
  return n > 0 ? h.getRange(2, 1, n, HOJAS[nombre].length).getValues() : [];
}

function lista_(texto) {
  return String(texto || '').split(',').map((x) => x.trim()).filter(String);
}

function leerConfig_() {
  const categorias = usarCategorias_();
  const v = {};
  CONFIG_INICIAL.forEach((f) => { v[f[0]] = f[1]; });
  leerFilas_('Config').forEach((f) => { if (f[0]) v[String(f[0]).trim()] = String(f[1]).trim(); });
  const si = (k) => normalizar(v[k]) === 'si';
  return {
    problemas: categorias.problemas,
    real: normalizar(v.MODO) === 'real',
    lote: Math.min(Math.max(parseInt(v.LOTE, 10) || 50, 1), 100),
    misNombres: lista_(v.MIS_NOMBRES),
    intereses: lista_(v.INTERESES),
    excluir: lista_(v.EXCLUIR),
    resumen: si('RESUMEN_DIARIO'),
    horaResumen: Math.min(Math.max(parseInt(v.HORA_RESUMEN, 10) || 0, 0), 23),
    diasSinRespuesta: Math.max(parseInt(v.DIAS_SIN_RESPUESTA, 10) || 21, 1),
    diasRecordar: Math.max(parseInt(v.DIAS_RECORDAR, 10) || 2, 1),
    usarApi: si('USAR_API') && !!v.API_URL && !!v.CUENTA,
    apiUrl: v.API_URL.replace(/\/+$/, ''),
    cuenta: v.CUENTA,
    enviarPersonales: si('ENVIAR_PERSONALES'),
    enviarEnlace: si('ENVIAR_ENLACE'),
    pdf: si('ADJUNTOS_PDF'),
    protegidos: leerFilas_('Protegidos').map((f) => String(f[0])).filter(String),
    reglas: leerFilas_('Reglas')
      .filter((f) => normalizar(f[3]) !== 'no' && f[2])
      .map((f, i) => ({ id: 'hoja-' + (i + 2), domain: String(f[0]), subject_contains: String(f[1]), category: idDeCategoria_(f[2]) })),
  };
}

function cambiarConfig_(clave, valor) {
  const i = leerFilas_('Config').findIndex((f) => String(f[0]).trim() === clave);
  if (i < 0) agregarFilas_('Config', [[clave, valor, '']]);
  else hoja_('Config').getRange(i + 2, 2, 1, 1).setValues([[valor]]);
}

/** Estado por hilo: {id: {fila, hash, fecha, categoria, situacion, reintentar}} */
function leerEstado_() {
  const e = {};
  leerFilas_('Estado').forEach((f, i) => {
    e[f[0]] = { fila: i + 2, hash: f[1], fecha: Number(f[2]), categoria: f[3], situacion: f[4], reintentar: Number(f[5]) || 0 };
  });
  return e;
}

function guardarEstado_(estado, cambios) {
  const nuevas = [];
  cambios.forEach((c) => {
    const fila = [c.id, c.hash || '', c.fecha, c.categoria, c.situacion, c.reintentar || ''];
    const previo = estado[c.id];
    if (previo) hoja_('Estado').getRange(previo.fila, 1, 1, 6).setValues([fila]);
    else nuevas.push(fila);
  });
  const primera = agregarFilas_('Estado', nuevas);
  cambios.forEach((c) => {
    const i = nuevas.findIndex((f) => f[0] === c.id);
    estado[c.id] = Object.assign({}, c, { fila: i >= 0 ? primera + i : estado[c.id].fila });
  });
}
