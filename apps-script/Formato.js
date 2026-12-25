/** Diseño de las pestañas. Solo se aplica al crearlas: no pisa lo que cambies después. */

const COLOR = {
  marino: '#16314d', franja: '#f0f4f7', linea: '#d7dfe4', gris: '#54626e', editable: '#0033cc',
  verde: ['#d8f2dd', '#00660f'], ambar: ['#fff0cc', '#724c00'], rojo: ['#f9dddb', '#b2261e'],
};

const FORMATO = {
  Config: { pestana: '#16314d', anchos: [160, 300, 460] },
  Categorias: { pestana: '#00b893', anchos: [200, 420, 100, 130, 130, 170, 130, 80, 160], ocultas: [9, 1] },
  Sugerencias: { pestana: '#7a5cc4', anchos: [120, 210, 380, 100, 130, 180, 90, 320, 260] },
  Suscripciones: { pestana: '#7a5cc4', anchos: [220, 280, 130, 90, 130, 190, 330, 330], fechas: [5], recortar: true },
  Protegidos: { pestana: '#00b893', anchos: [300, 300] },
  Reglas: { pestana: '#00b893', anchos: [230, 230, 230, 130] },
  Postulaciones: { pestana: '#00b893', anchos: [190, 220, 120, 260, 110, 120, 140, 150, 160, 110, 260, 110, 160], fechas: [7], dias: [5, 6], recortar: true, ocultas: [12, 2] },
  Simulacion: { pestana: '#f1a600', anchos: [130, 260, 330, 180, 180, 100, 330, 100], fechas: [1], recortar: true },
  Registro: { pestana: '#247cdf', anchos: [150, 150, 150, 150, 260, 260, 150, 150, 300, 150, 150, 150, 150, 150, 150], fechas: [1], recortar: true },
  Estado: { pestana: '#99a5b2', anchos: [160, 160, 160, 160, 160, 160], recortar: true },
  Ejecuciones: { pestana: '#99a5b2', anchos: [140, 140, 140, 140, 100, 100, 100, 400], fechas: [2, 3], recortar: true },
};

function darFormato_(h, nombre) {
  const f = FORMATO[nombre];
  const columnas = f.anchos.length;
  if (h.getMaxColumns() > columnas) h.deleteColumns(columnas + 1, h.getMaxColumns() - columnas);
  const filas = nombre === 'Config' ? CONFIG_INICIAL.length + 1 : h.getMaxRows();
  const cuerpo = (columna, n) => h.getRange(2, columna, filas - 1, n || 1);

  h.setTabColor(f.pestana);
  h.setHiddenGridlines(true);
  f.anchos.forEach((ancho, i) => h.setColumnWidth(i + 1, ancho));
  const todo = h.getRange(1, 1, filas, columnas);
  todo.setFontFamily('Arial').setFontSize(10).setVerticalAlignment('middle');
  todo.applyRowBanding().setHeaderRowColor(COLOR.marino).setFirstRowColor('#ffffff').setSecondRowColor(COLOR.franja);
  h.getRange(1, 1, 1, columnas).setFontSize(11).setFontWeight('bold').setFontColor('#ffffff');
  if (f.recortar) todo.setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  (f.fechas || []).forEach((c) => cuerpo(c).setNumberFormat('dd/mm/yyyy hh:mm').setHorizontalAlignment('left'));

  (f.dias || []).forEach((c) => cuerpo(c).setNumberFormat('dd/mm/yyyy').setHorizontalAlignment('left'));
  if (f.ocultas) h.hideColumns(f.ocultas[0], f.ocultas[1]);

  const lista = ponerLista_;
  const resaltar = resaltar_;
  const nueva = () => SpreadsheetApp.newConditionalFormatRule();

  if (nombre === 'Config') {
    todo.setWrap(true);
    cuerpo(1).setFontWeight('bold').setFontColor(COLOR.marino);
    cuerpo(2).setFontColor(COLOR.editable).setHorizontalAlignment('left');
    cuerpo(3).setFontColor(COLOR.gris);
    cuerpo(1, 3).setBorder(null, null, true, null, null, true, COLOR.linea, SpreadsheetApp.BorderStyle.SOLID);
    CONFIG_INICIAL.forEach((c, i) => {
      if (c[0] === 'MODO') lista(h.getRange(i + 2, 2, 1, 1), ['simulacion', 'real']);
      else if (c[1] === 'SI' || c[1] === 'NO') lista(h.getRange(i + 2, 2, 1, 1), ['SI', 'NO']);
    });
    const modo = h.getRange(2, 2, 1, 1);
    h.setConditionalFormatRules([
      resaltar(nueva().whenTextEqualTo('simulacion'), modo, COLOR.ambar), resaltar(nueva().whenTextEqualTo('real'), modo, COLOR.verde)]);
  } else if (nombre === 'Reglas') {
    lista(cuerpo(3), nombresActivos_());
    lista(cuerpo(4), ['SI', 'NO']);
  } else if (nombre === 'Categorias') {
    cuerpo(2).setWrap(true).setFontColor(COLOR.gris);
    cuerpo(1).setFontWeight('bold').setFontColor(COLOR.marino);
    [[3, PRIORIDADES], [5, RESUMEN], [7, DECIDE]].forEach((x) => lista(cuerpo(x[0]), Object.values(x[1])));
    lista(cuerpo(4), opcionesArchivar_());
    [6, 8].forEach((c) => lista(cuerpo(c), ['SI', 'NO']));
    h.setConditionalFormatRules([
      resaltar(nueva().whenTextEqualTo(PRIORIDADES.alta), cuerpo(3), COLOR.verde), resaltar(nueva().whenTextEqualTo(PRIORIDADES.media), cuerpo(3), COLOR.ambar)]);
  } else if (nombre === 'Sugerencias') {
    [3, 8, 9].forEach((c) => cuerpo(c).setWrap(true).setFontColor(COLOR.gris));
    cuerpo(2).setFontWeight('bold').setFontColor(COLOR.marino);
    lista(cuerpo(1), ['Agregar', 'Unir', 'Solo reglas', 'Descartar', 'Aplicada', 'Ya la tienes']);
    lista(cuerpo(4), Object.values(PRIORIDADES));
    lista(cuerpo(5), opcionesArchivar_());
    lista(cuerpo(6), nombresActivos_());
    h.setConditionalFormatRules([
      resaltar(nueva().whenTextEqualTo('Agregar'), cuerpo(1), COLOR.verde), resaltar(nueva().whenTextEqualTo('Unir'), cuerpo(1), COLOR.ambar)]);
  } else if (nombre === 'Suscripciones') {
    cuerpo(4).setNumberFormat('0%');
  } else if (nombre === 'Postulaciones') {
    lista(cuerpo(3), ESTADOS);
    const estado = (texto, color) => resaltar(nueva().whenTextEqualTo(texto), cuerpo(3), color);
    h.setConditionalFormatRules([
      estado('Entrevista', COLOR.verde), estado('Oferta', COLOR.verde), estado('Prueba', COLOR.ambar), estado('En proceso', COLOR.ambar),
      estado('Rechazada', COLOR.rojo)]);
  } else if (nombre === 'Simulacion') {
    colorearSimulacion_(h);
  } else if (nombre === 'Ejecuciones') {
    h.setConditionalFormatRules([resaltar(nueva().whenNumberGreaterThan(0), cuerpo(7), COLOR.rojo)]);
  }
}

function ponerLista_(rango, valores) {
  rango.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(valores, true).setAllowInvalid(false).build());
}

function resaltar_(regla, rango, color) {
  return regla.setBackground(color[0]).setFontColor(color[1]).setBold(true).setRanges([rango]).build();
}

function nombresActivos_() {
  return CATEGORIAS.filter((c) => c.activa !== false).map((c) => c.nombre);
}

/** JavaScript pone primero las claves numéricas: aquí van en el orden que se lee mejor. */
function opcionesArchivar_() {
  return [ARCHIVAR.nunca, ARCHIVAR.ya].concat(Object.keys(ARCHIVAR).filter(Number).map((d) => ARCHIVAR[d]));
}

/** Verde para lo de prioridad alta y ámbar para lo dudoso. */
function colorearSimulacion_(h) {
  const columna = h.getRange(2, 4, h.getMaxRows() - 1, 1);
  const regla = (c, color) => resaltar_(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(c.nombre), columna, color);
  h.setConditionalFormatRules(CATEGORIAS.filter((c) => c.activa !== false && c.prioridad === 'alta').map((c) => regla(c, COLOR.verde))
    .concat([regla(categoriaPorId('por_revisar'), COLOR.ambar)]));
}

/** Las listas de otras pestañas ofrecen siempre las categorías actuales. */
function ponerListas_() {
  const reglas = hoja_('Reglas');
  const filas = leerFilas_('Reglas');
  filas.forEach((f, i) => {
    const c = categoriaPorId(idDeCategoria_(f[2]));
    if (f[2] && c && f[2] !== c.nombre) reglas.getRange(i + 2, 3, 1, 1).setValues([[c.nombre]]);
  });
  ponerLista_(reglas.getRange(2, 3, reglas.getMaxRows() - 1, 1), nombresActivos_());
  const sugerencias = hoja_('Sugerencias');
  ponerLista_(sugerencias.getRange(2, 6, sugerencias.getMaxRows() - 1, 1), nombresActivos_());
  colorearSimulacion_(hoja_('Simulacion'));
}
