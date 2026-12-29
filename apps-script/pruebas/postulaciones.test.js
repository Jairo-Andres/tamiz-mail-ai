const test = require('node:test');
const assert = require('node:assert/strict');
const { crearEntorno } = require('./google_falso');
const { evaluar, importante, ETAPAS } = require('../../scripts/evaluar.js');

const DIA = 24 * 60 * 60 * 1000;
const COL = { empresa: 0, cargo: 1, estado: 2, paso: 3, entrevista: 6, agenda: 7, notas: 10 };
const real = (correos, opciones) => {
  const e = crearEntorno(correos, opciones);
  e.configurar('MODO', 'real');
  return e;
};
const correo = (id, de, asunto, cuerpo = '') => ({ id, de, asunto, cuerpo });
const llega = (h, m, cuando) => { h._mensajes.push(m); h._fecha = cuando; h._bandeja = true; };

test('evaluación: ninguna regla archiva un correo importante', () => {
  const mal = evaluar().filter((x) => x.archiva && importante(x));
  assert.deepEqual(mal.map((x) => x.asunto), []);
});

test('evaluación: el enmascarado y la lectura de etapas no empeoran', () => {
  const xs = evaluar();
  const escapados = xs.filter((x) => x.via === 'ia').reduce((n, x) => n + x.fugas.length, 0);
  assert.ok(escapados <= 2, 'datos sin ocultar que llegan a la IA: ' + escapados);
  const { g } = crearEntorno([]);
  const mal = xs.filter((x) => ETAPAS.includes(x.clase) && g.leerEtapa({ asunto: x.asunto, texto: x.cuerpo }) !== x.etapa);
  assert.deepEqual(mal.map((x) => x.asunto), []);
});

test('ni una regla propia archiva a quien escribe por un proceso', () => {
  const { g } = crearEntorno([]);
  const propia = [{ id: 1, domain: 'linkedin.com', category: 'promociones_redes' }];
  const c = { de: 'LinkedIn <x@linkedin.com>', asunto: 'Mensaje nuevo', texto: 'Hola, soy reclutadora y me gustaría agendar una entrevista' };
  assert.equal(g.clasificarPorReglas(c, propia).category, 'proceso_activo');
  assert.equal(g.clasificarPorReglas({ ...c, asunto: 'Hola', texto: '¿Podemos hablar?' }, propia), null, 'sin contexto de empleo decide la IA');
  assert.equal(g.clasificarPorReglas({ ...c, texto: 'A tu red le gusta esto' }, propia).category, 'promociones_redes');
});

test('una postulación avanza de enviada a entrevista y propone el evento sin crearlo', () => {
  const e = real([correo(1, 'LinkedIn <jobs-noreply@linkedin.com>', 'Tu solicitud se envió a Uno Labs', 'Tu solicitud para Desarrollador Python en Uno Labs')]);
  e.g.ejecutar();
  assert.deepEqual(e.filas('Postulaciones').map((f) => f.slice(0, 3)), [['Uno Labs', 'Desarrollador Python', 'Enviada']]);
  e.hilos.push(real([correo(2, 'Ana <ana@unolabs.example>', 'Entrevista con Uno Labs', 'Te citamos a entrevista en Uno Labs para el cargo de Desarrollador Python el 14 de enero de 2027 a las 3:30 p. m.')]).hilos[0]);
  e.g.ejecutar();
  const f = e.filas('Postulaciones');
  assert.equal(f.length, 1);
  assert.equal(f[0][COL.estado], 'Entrevista');
  assert.equal(f[0][COL.entrevista].getTime(), new Date(2027, 0, 14, 15, 30).getTime());
  assert.match(f[0][COL.agenda], /^https:\/\/calendar\.google\.com\/.*dates=20270114T153000\/20270114T163000$/);
});

test('un estado escrito a mano no se pisa: el nuevo queda como sugerencia', () => {
  const e = real([correo(1, 'Ana <ana@unolabs.example>', 'Prueba técnica', 'Tienes una prueba técnica pendiente en Uno Labs')]);
  e.g.ejecutar();
  assert.equal(e.filas('Postulaciones')[0][COL.estado], 'Prueba');
  e.libro.Postulaciones._d[1][COL.estado] = 'Cerrada';
  e.libro.Postulaciones._d[1][COL.notas] = 'No me interesa';
  llega(e.hilos[0], { de: 'Ana <ana@unolabs.example>', asunto: 'Entrevista', cuerpo: 'Queremos agendar una entrevista' }, Date.now() + 1000);
  e.g.ejecutar();
  const f = e.filas('Postulaciones')[0];
  assert.deepEqual([f[COL.estado], f[COL.paso], f[COL.notas]], ['Cerrada', 'El correo dice: Entrevista', 'No me interesa']);
});

test('un correo viejo leído después no hace retroceder el proceso', () => {
  const { g } = crearEntorno([]);
  const f = Array(13).fill('');
  const ahora = Date.now();
  g.actualizarPostulacion_(f, 'b', { fecha: ahora }, { empresa: 'Uno', cargo: '', etapa: 'rechazo', cita: null });
  assert.equal(f[COL.estado], 'Rechazada');
  g.actualizarPostulacion_(f, 'a', { fecha: ahora - 9 * DIA }, { empresa: 'Uno', cargo: 'QA', etapa: 'entrevista', cita: null });
  assert.deepEqual([f[COL.estado], f[COL.cargo]], ['Rechazada', 'QA']);
});

test('sin novedades en 21 días pasa a Sin respuesta, y una respuesta la reactiva', () => {
  const e = real([correo(1, 'Computrabajo <postulaciones@computrabajo.com>', 'Te postulaste a Analista', 'Tu hoja de vida se envió a la empresa Dos Datos.')]);
  e.hilos[0]._fecha = Date.now() - 22 * DIA;
  e.g.ejecutar();
  assert.equal(e.filas('Postulaciones')[0][COL.estado], 'Sin respuesta');
  llega(e.hilos[0], { de: 'Computrabajo <x@computrabajo.com>', asunto: 'x', cuerpo: 'La empresa Dos Datos preseleccionó tu hoja de vida. Fuiste preseleccionado.' }, Date.now());
  e.g.ejecutar();
  const f = e.filas('Postulaciones');
  assert.equal(f.length, 1);
  assert.notEqual(f[0][COL.estado], 'Rechazada');
});

test('las encuestas automáticas no crean postulaciones y la simulación tampoco', () => {
  const encuesta = correo(1, 'Computrabajo <encuestas@computrabajo.com>', '¿La empresa Tres se comunicó contigo?');
  const e = real([encuesta]);
  e.g.ejecutar();
  assert.equal(e.filas('Postulaciones').length, 0);
  const s = crearEntorno([correo(2, 'LinkedIn <jobs-noreply@linkedin.com>', 'Tu solicitud se envió a Uno Labs')]);
  s.g.ejecutar();
  assert.equal(s.filas('Postulaciones').length, 0);
});

test('el resumen recuerda a quien no respondiste y calla cuando ya lo hiciste', () => {
  const e = real([correo(1, 'Ana <ana@unolabs.example>', 'Entrevista en Uno Labs', '¿Qué disponibilidad tienes?'), correo(2, 'Avisos <no-reply@dos.example>', 'Entrevista confirmada', 'Hola')]);
  e.hilos.forEach((h) => { h._fecha = Date.now() - 3 * DIA; });
  e.g.ejecutar();
  e.g.enviarResumen();
  assert.match(e.enviados[0].htmlBody, /Esperan tu respuesta \(1\)/);
  assert.match(e.enviados[0].htmlBody, /hace 3 días/);
  llega(e.hilos[0], { de: 'camilo@gmail.example', asunto: 'Re', cuerpo: 'Puedo el jueves' }, Date.now() - 2.5 * DIA);
  e.g.enviarResumen();
  assert.ok(!/Esperan tu respuesta/.test(e.enviados[1].htmlBody));
});

test('la fecha de la cita exige día y hora', () => {
  const { g } = crearEntorno([]);
  const dic = new Date(2026, 11, 24).getTime();
  const leer = (t) => { const d = g.leerCita(t, dic); return d && [d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes()].join('-'); };
  assert.equal(leer('el jueves 7 de enero a las 3:30 p. m.'), '2027-1-7-15-30');
  assert.equal(leer('mié 13 ene 2027 11am – 12pm'), '2027-1-13-11-0');
  assert.equal(leer('28 de diciembre a las 9:00'), '2026-12-28-9-0');
  assert.equal(leer('el 12 de enero'), null);
  assert.equal(leer('31 de febrero a las 9:00'), null);
  assert.equal(leer('te esperamos pronto'), null);
});

test('la API recibe cuántas postulaciones hay, nunca empresas ni cargos', () => {
  const pedidos = [];
  const e = real([correo(1, 'LinkedIn <jobs-noreply@linkedin.com>', 'Tu solicitud se envió a Uno Labs', 'Tu solicitud para Desarrollador Python en Uno Labs')],
    { api: (url, op) => { pedidos.push(op.payload || ''); return { codigo: 200, datos: {} }; } });
  e.props.API_CLAVE = 'x'.repeat(40);
  [['USAR_API', 'SI'], ['CUENTA', 'personal'], ['API_URL', 'https://api.example']].forEach((x) => e.configurar(...x));
  e.g.ejecutar();
  assert.deepEqual(JSON.parse(pedidos.at(-1)).funnel, { Enviada: 1 });
  assert.doesNotMatch(pedidos.join(), /Uno Labs|Desarrollador/);
});

const muchos = (n) => Array.from({ length: n }, (_, i) => correo(i, 'Platzi <x@platzi.com>', 'Curso ' + i));

test('deshacer la limpieza devuelve todos sus lotes y respeta las demás ejecuciones', () => {
  const pedidos = [];
  const opciones = { respuesta: '20', api: (url, op) => { pedidos.push([new URL(url).pathname, op.payload]); return { codigo: 200, datos: {} }; } };
  const e = real(muchos(40), opciones);
  e.configurar('LOTE', '5');
  e.g.ejecutar();
  e.props.API_CLAVE = 'x'.repeat(40);
  [['USAR_API', 'SI'], ['CUENTA', 'personal'], ['API_URL', 'https://api.example']].forEach((x) => e.configurar(...x));
  e.g.iniciarAcumulado();
  e.g.continuarLimpieza();
  assert.equal(e.hilos.filter((h) => !h._bandeja).length, 25);
  e.g.deshacerLimpieza();
  assert.equal(e.hilos.filter((h) => !h._bandeja).length, 5);
  assert.equal(e.hilos.filter((h) => h._et.size).length, 5);
  assert.deepEqual(e.activadores.map((t) => t.getHandlerFunction()), []);
  assert.equal(JSON.parse(pedidos.filter((p) => p[0] === '/v1/sync/ack').at(-1)[1]).undone_items.length, 20);
  e.g.deshacerLimpieza();
  assert.match(e.avisos.at(-1), /No hay ninguna/);
  e.g.iniciarAcumulado();
  e.g.continuarLimpieza();
  assert.equal(e.hilos.filter((h) => !h._bandeja).length, 25, 'una limpieza nueva vuelve a ordenar lo deshecho');
});

test('deshacer una limpieza grande sigue en otra vuelta si no alcanza el tiempo', () => {
  const e = real(muchos(10), { respuesta: 'todo' });
  e.g.iniciarAcumulado();
  e.g.continuarLimpieza();
  let t = Date.now();
  e.g.Date = class extends Date { static now() { return (t += 60 * 1000); } }; // Cada consulta gasta un minuto.
  e.g.deshacerLimpieza();
  assert.match(e.avisos.at(-1), /Faltan \d+/);
  assert.deepEqual(e.activadores.map((x) => x.getHandlerFunction()), ['continuarDeshacer']);
  e.g.Date = Date;
  e.g.continuarDeshacer();
  assert.ok(e.hilos.every((h) => h._bandeja && !h._et.size));
  assert.equal(e.activadores.length, 0);
});

test('una hoja de la versión anterior gana las columnas y opciones nuevas sin perder nada', () => {
  const e = crearEntorno([]);
  e.g.prepararHoja();
  const viejo = crearEntorno(muchos(1));
  viejo.libro.Registro = e.libro.Registro;
  viejo.libro.Config = e.libro.Config;
  viejo.libro.Registro._d[0].pop();
  viejo.libro.Registro.deleteColumns(15, 1);
  viejo.libro.Config._d.splice(8, 2);
  viejo.configurar('MIS_NOMBRES', 'Camilo');
  viejo.configurar('MODO', 'real');
  viejo.g.ejecutar();
  assert.equal(viejo.libro.Registro._d[0][14], 'Limpieza');
  assert.equal(viejo.libro.Registro.getMaxColumns(), 15);
  const config = viejo.filas('Config');
  assert.equal(config.find((f) => f[0] === 'MIS_NOMBRES')[1], 'Camilo');
  assert.equal(config.filter((f) => f[0] === 'DIAS_RECORDAR').length, 1);
});
