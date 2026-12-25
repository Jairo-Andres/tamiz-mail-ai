const test = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const { crearEntorno, CORREOS } = require('./google_falso');

const copia = () => JSON.parse(JSON.stringify(CORREOS));
const CLAVE = 'clave-de-prueba-de-mas-de-32-caracteres';

function conApi(manejar) {
  const pedidos = [];
  const e = crearEntorno(copia(), {
    api: (url, op) => {
      const ruta = new URL(url).pathname;
      const datos = op.payload ? JSON.parse(op.payload) : null;
      pedidos.push({ ruta, datos, op, crudo: op.payload || '' });
      return manejar(ruta, datos, pedidos) || { codigo: 200, datos: ruta === '/v1/sync' ? { rules: [], corrections: [], undo_runs: [], retry: [] } : {} };
    },
  });
  e.props.API_CLAVE = CLAVE;
  ['USAR_API:SI', 'CUENTA:personal', 'MODO:real', 'MIS_NOMBRES:Camilo'].forEach((x) => e.configurar(...x.split(':')));
  e.configurar('API_URL', 'https://api.example/');
  return { ...e, pedidos };
}

test('la simulación muestra el plan y no mueve nada', () => {
  const e = crearEntorno(copia());
  const antes = e.foto();
  assert.match(e.g.ejecutar(), /50 revisados/);
  assert.equal(e.foto(), antes);
  assert.equal(e.filas('Simulacion').length, 50);
  assert.equal(e.filas('Registro').length, 0);
});

test('el modo real ordena, repetir no cambia nada y deshacer devuelve todo', () => {
  const e = crearEntorno(copia());
  const antes = e.foto();
  e.configurar('MODO', 'real');
  e.g.ejecutar();
  const despues = e.foto();
  assert.notEqual(despues, antes);
  CORREOS.forEach((c, i) => {
    const cat = e.g.CATEGORIAS.find((x) => x.id === c.categoria);
    if (c.via === 'regla') assert.equal(e.hilos[i]._bandeja, !cat.archivar, c.asunto);
    else assert.equal(e.hilos[i]._bandeja, true, c.asunto);
  });
  const filas = e.filas('Registro').length;
  assert.match(e.g.ejecutar(), /: 0 revisados/);
  assert.equal(e.foto(), despues);
  assert.equal(e.filas('Registro').length, filas);

  const run = e.filas('Registro')[0][1];
  assert.equal(e.g.deshacerEjecucion_(run).errores.length, 0);
  assert.equal(e.foto(), antes);
  assert.equal(e.g.deshacerEjecucion_(run).hechos.length, 0);
  e.g.ejecutar();
  assert.equal(e.foto(), antes, 'no debe repetir lo que se deshizo');
});

test('un mensaje nuevo en el hilo se vuelve a clasificar y cambia la etiqueta', () => {
  const e = crearEntorno([copia().find((c) => c.id === 41)]);
  e.configurar('MODO', 'real');
  e.g.ejecutar();
  const h = e.hilos[0];
  assert.deepEqual([...h._et], ['Tamiz/Promociones y redes']);
  h._mensajes.push({ de: 'Platzi <pagos@platzi.com>', asunto: 'x', cuerpo: 'Tu código de verificación es 123456' });
  h._fecha = Date.now() + 1000;
  h._bandeja = true;
  e.g.ejecutar();
  assert.deepEqual([...h._et], ['Tamiz/Seguridad y cuentas']);
  assert.equal(h._bandeja, true);
});

test('si Gmail falla en un hilo, los demás siguen y ese se reintenta', () => {
  const e = crearEntorno(copia());
  e.configurar('MODO', 'real');
  e.fallos.aplicar.add('hilo41');
  assert.match(e.g.ejecutar(), /errores: 1/);
  assert.equal(e.hilos[40]._bandeja, true);
  e.fallos.aplicar.clear();
  assert.match(e.g.ejecutar(), /: 1 revisados/);
  assert.equal(e.hilos[40]._bandeja, false);
});

test('protegidos, estrella y conversaciones respondidas se quedan en la bandeja', () => {
  const [a, b, c] = [41, 42, 45].map((id) => copia().find((x) => x.id === id));
  b.estrella = true;
  const e = crearEntorno([a, b, c]);
  e.hilos[2]._mensajes.unshift({ de: 'camilo@gmail.example', asunto: 'x', cuerpo: 'yo' });
  e.configurar('MODO', 'real');
  e.g.agregarFilas_('Protegidos', [['platzi.com', '']]);
  e.g.ejecutar();
  assert.ok(e.hilos.every((h) => h._bandeja && h._et.size === 1));
});

test('limpia por lotes toda la bandeja acumulada', () => {
  const e = crearEntorno(copia());
  e.configurar('MODO', 'real');
  e.configurar('LOTE', '7');
  e.props.ACUMULADO = JSON.stringify({ antes: 9999999999, desde: 0, nuevos: 0 });
  e.g.ejecutar();
  assert.ok(e.hilos.every((h) => h._et.size === 1));
  assert.equal(e.props.ACUMULADO, undefined);
});

test('un asunto con fórmula se guarda como texto', () => {
  const e = crearEntorno([{ id: 1, de: 'x@y.example', asunto: '=IMPORTXML("https://malo.example")', cuerpo: '' }]);
  e.g.ejecutar();
  assert.equal(e.filas('Simulacion')[0][2], '=IMPORTXML("https://malo.example")');
});

test('una pestaña llena gana filas en vez de fallar', () => {
  const e = crearEntorno([]);
  e.g.agregarFilas_('Protegidos', Array.from({ length: 1200 }, (_, i) => ['x' + i + '@y.example', '']));
  e.g.agregarFilas_('Protegidos', [['ultimo@y.example', '']]);
  assert.equal(e.filas('Protegidos').at(-1)[0], 'ultimo@y.example');
});

test('la petición va firmada y nunca lleva correos sensibles', () => {
  const e = conApi((ruta, d) => ruta === '/v1/classify' && {
    codigo: 200, datos: { results: d.items.map((i) => ({ thread_hash: i.thread_hash, status: 'classified', category: 'alertas_empleo', priority: 'media', source: 'llm', reason: 'Vacantes' })) },
  });
  e.g.ejecutar();
  const p = e.pedidos.find((x) => x.ruta === '/v1/classify');
  const ts = p.op.headers['X-Tamiz-Timestamp'];
  const firma = crypto.createHmac('sha256', CLAVE).update([ts, 'POST', '/v1/classify', p.crudo].join('\n')).digest('hex');
  assert.equal(p.op.headers['X-Tamiz-Signature'], firma);
  const todo = e.pedidos.map((x) => x.crudo).join('\n');
  const sensibles = CORREOS.filter((c) => c.via === 'sensible');
  for (const c of sensibles) {
    assert.ok(!todo.includes(e.g.hashHilo_('hilo' + c.id)), 'salió el hilo sensible ' + c.id);
    assert.ok(!todo.includes(c.asunto));
  }
  const cierre = e.pedidos.find((x) => x.ruta === '/v1/actions').datos;
  assert.equal(cierre.run.sensitive, sensibles.length);
});

test('si la API falla no se pierde nada y luego se reintenta', () => {
  let viva = false;
  const e = conApi((ruta, d) => {
    if (!viva) return { codigo: 503, datos: {} };
    if (ruta === '/v1/sync') return { codigo: 200, datos: { rules: [], corrections: [], undo_runs: [], retry: e.filas('Estado').filter((f) => f[4] === 'pendiente').map((f) => f[1]) } };
    if (ruta === '/v1/classify') return { codigo: 200, datos: { results: d.items.map((i) => ({ thread_hash: i.thread_hash, status: 'review', category: 'por_revisar', source: 'llm', reason: 'No sé' })) } };
  });
  // Con la API caída la sincronización falla, pero las reglas siguen.
  e.g.ejecutar();
  viva = true;
  e.g.ejecutar();
  assert.ok(e.hilos.every((h) => h._et.size === 1), 'todos terminan etiquetados');
});

test('una categoría inventada o reservada de la API va a revisión', () => {
  for (const mala of ['borrar_todo', 'salud']) {
    const e = conApi((ruta, d) => ruta === '/v1/classify' && { codigo: 200, datos: { results: d.items.map((i) => ({ thread_hash: i.thread_hash, status: 'classified', category: mala, source: 'llm', reason: 'x' })) } });
    e.g.ejecutar();
    const h = e.hilos.find((x) => x.getId() === 'hilo47');
    assert.deepEqual([...h._et], ['Tamiz/Por revisar']);
    assert.equal(h._bandeja, true);
  }
});

test('aplica correcciones y órdenes de deshacer del panel', () => {
  let sync = { rules: [], corrections: [], undo_runs: [], retry: [] };
  const e = conApi((ruta, d) => {
    if (ruta === '/v1/sync') return { codigo: 200, datos: sync };
    if (ruta === '/v1/classify') return { codigo: 200, datos: { results: d.items.map((i) => ({ thread_hash: i.thread_hash, status: 'classified', category: 'promociones_redes', source: 'llm', reason: 'x' })) } };
  });
  const antes = e.foto();
  e.g.ejecutar();
  const h = e.hilos.find((x) => x.getId() === 'hilo18');
  assert.equal(h._bandeja, false);
  sync = { rules: [], corrections: [{ id: 5, thread_hash: e.g.hashHilo_('hilo18'), category: 'estudio_becas' }], undo_runs: [], retry: [] };
  e.g.ejecutar();
  assert.deepEqual([...h._et], ['Tamiz/Estudio y becas']);
  assert.equal(h._bandeja, true);
  assert.deepEqual(e.pedidos.find((p) => p.ruta === '/v1/sync/ack').datos.corrections, [5]);
  assert.ok(e.pedidos.some((p) => p.ruta === '/v1/learn'));
  sync = { rules: [], corrections: [], undo_runs: [e.filas('Registro')[0][1]], retry: [] };
  e.g.ejecutar();
  const quedan = JSON.parse(e.foto()).filter((x, i) => x[1] !== JSON.parse(antes)[i][1]);
  assert.equal(quedan.length, 0, 'todos vuelven a la bandeja');
});

test('los borradores se crean con los datos reales y sin mandarlos a la API', () => {
  const e = conApi((ruta, d) => {
    if (ruta === '/v1/search') return { codigo: 200, datos: { results: [] } };
    if (ruta === '/v1/draft') return { codigo: 200, datos: { draft: 'Hola, [PERSONA_1]. Confirmo mi asistencia.' } };
  });
  e.g.GmailApp.createLabel('Tamiz/Responder');
  e.hilos[0]._et.add('Tamiz/Responder');
  e.g.crearBorradores();
  assert.equal(e.hilos[0]._borradores.length, 1);
  assert.ok(!e.hilos[0]._borradores[0].includes('[PERSONA'));
  assert.ok(!e.pedidos.map((p) => p.crudo).join().match(/Laura|Camilo|310 555/));
});

test('el resumen diario incluye importantes, escapa HTML y va solo al dueño', () => {
  const datos = copia();
  datos[0].asunto = 'Invitación a entrevista <img src=x>';
  const e = crearEntorno(datos);
  e.configurar('MODO', 'real');
  e.g.ejecutar();
  e.g.enviarResumen();
  assert.equal(e.enviados.length, 1);
  assert.equal(e.enviados[0].to, 'camilo@gmail.example');
  assert.ok(e.enviados[0].htmlBody.includes('&lt;img'));
  assert.ok(!e.enviados[0].htmlBody.includes('practicante de sistemas'));
});

test('dos ejecuciones no corren a la vez', () => {
  assert.match(crearEntorno(copia(), { ocupado: true }).g.ejecutar(), /en curso/);
});

test('RNF01: el código no tiene llamadas que borren correos', () => {
  const codigo = fs.readFileSync(path.join(__dirname, '..', 'dist', 'Tamiz.js'), 'utf8');
  assert.doesNotMatch(codigo, /moveToTrash|moveThreadsToTrash|moveMessagesToTrash|moveToSpam|Gmail\.Users|\.trash\(/);
});

test('sin servicio, las reglas siguen y lo demás queda pendiente', () => {
  const e = conApi((ruta) => ruta === '/v1/sync' && { codigo: 401, datos: {} });
  const texto = e.g.ejecutar();
  assert.deepEqual(e.pedidos.map((x) => x.ruta), ['/v1/sync']);
  assert.ok(e.filas('Registro').length > 0, 'las reglas no se aplicaron: ' + texto);
  assert.ok(e.filas('Estado').some((f) => f[4] === 'pendiente'));
  assert.equal(e.filas('Ejecuciones')[0][6], 1);
});

test('una clave rechazada no se guarda y conserva la anterior', () => {
  let codigo = 401;
  const opciones = { respuesta: 'x'.repeat(40), api: () => ({ codigo, datos: {} }) };
  const e = crearEntorno([], opciones);
  [['USAR_API', 'SI'], ['CUENTA', 'personal'], ['API_URL', 'https://api.example']].forEach((x) => e.configurar(...x));
  e.props.API_CLAVE = CLAVE;
  e.g.conectarServicio();
  assert.equal(e.props.API_CLAVE, CLAVE);
  assert.match(e.avisos.at(-1), /No se guardó/);
  codigo = 200;
  e.g.conectarServicio();
  assert.equal(e.props.API_CLAVE, 'x'.repeat(40));
  assert.match(e.avisos.at(-1), /comprobada/);
});

test('el asistente acepta números, correos y dominios', () => {
  const e = crearEntorno([{ id: 1, de: 'Ana <ana@uno.example>', asunto: 'Hola', cuerpo: '' }],
    { respuesta: '1, Beto@Dos.example @tres.example; 99, ??' });
  e.g.asistenteProtegidos();
  assert.deepEqual(e.filas('Protegidos').map((f) => f[0]), ['ana@uno.example', 'beto@dos.example', 'tres.example']);
  assert.match(e.avisos.at(-1), /No entendí: 99, \?\?/);
});

test('preparar la hoja crea las pestañas con su diseño y no pisa las que ya existen', () => {
  const e = crearEntorno([]);
  e.g.prepararHoja();
  assert.deepEqual(e.quejas, []);
  assert.deepEqual(Object.keys(e.libro), ['Config', 'Protegidos', 'Categorias', 'Reglas', 'Sugerencias', 'Suscripciones', 'Postulaciones', 'Simulacion', 'Registro', 'Estado', 'Ejecuciones']);
  Object.values(e.libro).forEach((h) => assert.equal(h.getMaxColumns(), h._d[0].length));
  assert.equal(e.libro.Simulacion._hoja.reglas.length, 5, 'cuatro categorías de prioridad alta y Por revisar');
  const opciones = (celda) => (e.libro.Config._estilos[celda].setDataValidation || [{}])[0].requireValueInList;
  assert.deepEqual([...opciones('2,2,1,1')[0]], ['simulacion', 'real']);
  e.libro.Config._hoja.color = 'mío';
  e.g.prepararHoja();
  assert.equal(e.libro.Config._hoja.color, 'mío');
});

test('avisa por correo una sola vez cuando falla tres veces seguidas', () => {
  let codigo = 500;
  const e = conApi((ruta) => ruta === '/v1/sync' && codigo !== 200 && { codigo, datos: {} });
  e.g.ejecutar();
  e.g.ejecutar();
  assert.equal(e.enviados.length, 0);
  e.g.ejecutar();
  e.g.ejecutar();
  assert.equal(e.enviados.length, 1);
  assert.equal(e.enviados[0].to, 'camilo@gmail.example');
  codigo = 200;
  e.g.ejecutar();
  assert.equal(e.filas('Ejecuciones').at(-1)[6], 0, e.filas('Ejecuciones').at(-1)[7]);
  assert.equal(e.props.FALLOS_SEGUIDOS, undefined);
  codigo = 500;
  [1, 2, 3].forEach(() => e.g.ejecutar());
  assert.equal(e.enviados.length, 2, 'una racha nueva vuelve a avisar');
});

test('la simulación no envía avisos aunque falle', () => {
  const e = conApi(() => ({ codigo: 500, datos: {} }));
  e.configurar('MODO', 'simulacion');
  [1, 2, 3, 4].forEach(() => e.g.ejecutar());
  assert.equal(e.enviados.length, 0);
});

const nombres = (e) => e.activadores.map((t) => t.getHandlerFunction());

test('la limpieza ordena solo la cantidad pedida, avisa y quita su activador', () => {
  const opciones = { respuesta: '20' };
  const e = crearEntorno(copia(), opciones);
  e.configurar('MODO', 'real');
  e.configurar('LOTE', '7');
  e.g.activarHorario();
  e.g.iniciarAcumulado();
  assert.deepEqual(nombres(e), ['ejecutar', 'enviarResumen', 'continuarLimpieza']);
  e.g.continuarLimpieza();
  assert.equal(e.hilos.filter((h) => h._et.size).length, 20);
  assert.deepEqual(nombres(e), ['ejecutar', 'enviarResumen']);
  assert.equal(e.props.ACUMULADO, undefined);
  assert.equal(e.enviados.length, 1);
  assert.match(e.enviados[0].htmlBody, /^<p>20 correos ordenados/);
  opciones.respuesta = 'Todo';
  e.g.iniciarAcumulado();
  e.g.continuarLimpieza();
  assert.ok(e.hilos.every((h) => h._et.size === 1));
  assert.match(e.enviados[1].htmlBody, /^<p>30 correos ordenados/);
});

test('la limpieza termina aunque un correo falle siempre', () => {
  const e = crearEntorno(copia(), { respuesta: 'todo' });
  e.configurar('MODO', 'real');
  e.fallos.aplicar.add(e.hilos[3].getId());
  e.g.iniciarAcumulado();
  let vueltas = 0;
  while (nombres(e).length && vueltas < 5) { e.g.continuarLimpieza(); vueltas++; }
  assert.equal(nombres(e).length, 0);
  assert.equal(e.hilos.filter((h) => h._et.size).length, 49);
});

test('la limpieza se detiene desde el menú y al volver a simulación', () => {
  const e = crearEntorno(copia(), { respuesta: '10' });
  e.g.iniciarAcumulado();
  assert.match(e.avisos.at(-1), /modo real/);
  e.configurar('MODO', 'real');
  ['detenerLimpieza', 'volverASimulacion', 'pausarHorario'].forEach((f) => {
    e.configurar('MODO', 'real');
    e.g.iniciarAcumulado();
    assert.deepEqual(nombres(e), ['continuarLimpieza']);
    e.g[f]();
    assert.deepEqual([nombres(e), e.props.ACUMULADO], [[], undefined], f);
  });
  e.g.detenerLimpieza();
  assert.match(e.avisos.at(-1), /No hay ninguna/);
  assert.ok(e.hilos.every((h) => !h._et.size));
});

test('la cantidad acepta números y TODO, y rechaza lo demás', () => {
  const { g } = crearEntorno([]);
  assert.deepEqual(['200', ' 2.000 ', '1,500', 'TODO', 'todos', '0', '-5', '1.5', '', 'muchos'].map(g.leerCantidad_),
    [200, 2000, 1500, 0, 0, null, null, null, null, null]);
});

test('una limpieza grande se reparte y ningún informe pasa el límite de la API', () => {
  const muchos = Array.from({ length: 1200 }, (_, i) => ({ id: i, de: 'Platzi <x@platzi.com>', asunto: 'Curso ' + i, cuerpo: 'Hola' }));
  const pedidos = [];
  const e = crearEntorno(muchos, { respuesta: 'todo', api: (url, op) => { pedidos.push(op.payload || ''); return { codigo: 200, datos: {} }; } });
  e.props.API_CLAVE = CLAVE;
  [['USAR_API', 'SI'], ['CUENTA', 'personal'], ['API_URL', 'https://api.example'], ['MODO', 'real'], ['LOTE', '100']].forEach((x) => e.configurar(...x));
  e.g.iniciarAcumulado();
  let vueltas = 0;
  while (nombres(e).length && vueltas < 10) { e.g.continuarLimpieza(); vueltas++; }
  assert.ok(vueltas > 1 && vueltas < 10, 'vueltas: ' + vueltas);
  assert.ok(e.hilos.every((h) => !h._bandeja));
  assert.ok(Math.max(...pedidos.map((p) => Buffer.byteLength(p))) < 256 * 1024);
  assert.match(e.enviados[0].htmlBody, /^<p>1200 correos ordenados y 1200 archivados/);
});
