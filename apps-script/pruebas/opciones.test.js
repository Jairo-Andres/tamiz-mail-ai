const test = require('node:test');
const assert = require('node:assert/strict');
const { crearEntorno, CORREOS } = require('./google_falso');

const copia = () => JSON.parse(JSON.stringify(CORREOS));
const DIA = 24 * 60 * 60 * 1000;
const fila = (e, nombre) => e.filas('Categorias').find((f) => f[0] === nombre);
const etiquetas = (h) => [...h._et];

function con(correos, cambios = {}, opciones = {}) {
  const e = crearEntorno(correos, opciones);
  e.g.leerConfig_();
  Object.keys(cambios).forEach((nombre) => Object.assign(fila(e, nombre), cambios[nombre]));
  return e;
}

test('una hoja que ya se usaba conserva las categorías de siempre', () => {
  const e = crearEntorno([], { respuesta: '2' });
  e.g.agregarFilas_('Ejecuciones', [['x', '', '', '', 1, 0, 0, '']]);
  e.g.prepararHoja();
  assert.deepEqual(e.preguntas, []);
  assert.deepEqual(e.filas('Categorias').map((f) => f[8]), [...e.g.CATEGORIAS].map((c) => c.id));
});

test('una hoja nueva pregunta para qué se usa y puede cambiar de perfil', () => {
  const opciones = { respuesta: '2' };
  const e = crearEntorno([], opciones);
  e.g.prepararHoja();
  assert.equal(e.preguntas.length, 1);
  const activas = () => e.filas('Categorias').filter((f) => f[7] === 'SI').map((f) => f[8]).sort();
  assert.ok(activas().includes('facturas_servicios') && !activas().includes('alertas_empleo'));
  ['seguridad_cuentas', 'salud', 'por_revisar'].forEach((id) => assert.ok(activas().includes(id)));
  opciones.respuesta = '1';
  e.g.elegirPerfil();
  assert.ok(activas().includes('alertas_empleo') && !activas().includes('facturas_servicios'));
  assert.ok(fila(e, 'Facturas y servicios'), 'se desactiva, no se borra');
});

test('la hoja no puede quitar los controles y corrige lo que falta', () => {
  const e = con([], { Salud: { 3: 'Al llegar', 6: 'Reglas e IA', 7: 'NO' }, 'Por revisar': { 3: 'Al llegar', 7: 'NO' } });
  e.g.agregarFilas_('Categorias', [['Viajes/Hotel, tren', 'Reservas', 'alta', 'A los 7 días', '', '', '', '', ''], ['Viajes Hotel tren', '', '', '', '', '', '', '', ''], ['¡¿?!', '', '', '', '', '', '', '', '']]);
  const r = e.g.usarCategorias_();
  const c = Object.fromEntries(r.lista.map((x) => [x.id, x]));
  assert.ok(!c.salud.archivar && c.salud.solo_reglas && c.salud.activa);
  assert.ok(!c.por_revisar.archivar && c.por_revisar.activa && !c.por_revisar.solo_reglas);
  assert.equal(c.viajes_hotel_tren.nombre, 'Viajes Hotel tren');
  assert.deepEqual([c.viajes_hotel_tren.prioridad, c.viajes_hotel_tren.dias, c.viajes_hotel_tren.resumen], ['alta', 7, 'lista']);
  assert.ok(c.categoria, 'un nombre sin letras también recibe identificador');
  assert.equal(r.problemas.length, 1);
  assert.equal(fila(e, 'Viajes/Hotel, tren')[8], 'viajes_hotel_tren');

  const h = e.libro.Categorias._d;
  h.splice(h.findIndex((f) => f[8] === 'salud'), 1);
  assert.ok(e.g.usarCategorias_().lista.some((x) => x.id === 'salud'));
  assert.ok(fila(e, 'Salud'), 'una categoría fija borrada vuelve a la hoja');
});

test('sin la categoría, su regla no se aplica y lo sensible no sale de Google', () => {
  const e = con([], { 'Alertas de empleo': { 7: 'NO' }, 'Pagos y compras': { 7: 'NO' } });
  e.g.leerConfig_();
  const correo = (de, asunto) => ({ de, dominio: e.g.dominioDe(de), asunto, texto: '' });
  assert.equal(e.g.clasificarPorReglas(correo('L <jobalerts-noreply@linkedin.com>', '12 nuevos empleos'), []), null);
  const banco = e.g.detectarSensible(correo('Banco <a@bancolombia.com.co>', 'Extracto'));
  assert.deepEqual([banco.category, banco.source], ['por_revisar', 'sensible']);
});

test('archivar después de unos días: espera, respeta la estrella y se puede deshacer', () => {
  const datos = copia().filter((c) => c.categoria === 'promociones_redes' && c.via === 'regla').slice(0, 3);
  const e = con(datos, { 'Promociones y redes': { 3: 'A los 7 días' } });
  e.g.ejecutar();
  assert.ok(e.filas('Simulacion').every((f) => f[4] === 'Etiquetar y archivar a los 7 días'));
  e.configurar('MODO', 'real');
  e.g.ejecutar();
  assert.ok(e.hilos.every((h) => h._bandeja && h._et.size === 1));
  const envejecer = (dias) => { e.filas('Registro').forEach((f) => { f[0] = new Date(Date.now() - dias * DIA); }); delete e.props.DIA_ARCHIVO; };
  envejecer(6);
  e.g.ejecutar();
  assert.ok(e.hilos.every((h) => h._bandeja), 'todavía no cumple el plazo');
  envejecer(8);
  e.hilos[1]._estrella = true;
  e.g.ejecutar();
  assert.deepEqual(e.hilos.map((h) => h._bandeja), [false, true, false]);
  const run = e.filas('Registro').at(-1)[1];
  assert.equal(e.g.deshacerEjecucion_(run).hechos.length, 2);
  assert.ok(e.hilos.every((h) => h._bandeja));
  delete e.props.DIA_ARCHIVO;
  e.g.ejecutar();
  assert.ok(e.hilos.every((h) => h._bandeja), 'no repite lo que se deshizo');
});

test('deshacer un archivado por plazo conserva la etiqueta que puso la primera ejecución', () => {
  const datos = copia().filter((c) => c.categoria === 'promociones_redes' && c.via === 'regla').slice(0, 1);
  const e = con(datos, { 'Promociones y redes': { 3: 'A los 3 días' } });
  e.configurar('MODO', 'real');
  e.g.ejecutar();
  e.filas('Registro').forEach((f) => { f[0] = new Date(Date.now() - 4 * DIA); });
  delete e.props.DIA_ARCHIVO;
  e.g.ejecutar();
  e.g.deshacerEjecucion_(e.filas('Registro').at(-1)[1]);
  assert.deepEqual(etiquetas(e.hilos[0]), ['Tamiz/Promociones y redes']);
});

test('renombrar una categoría mueve sus correos y deshacer sigue funcionando', () => {
  const datos = copia().filter((c) => c.categoria === 'promociones_redes' && c.via === 'regla').slice(0, 2);
  const e = con(datos);
  e.g.agregarFilas_('Reglas', [['x.example', '', 'promociones_redes', 'SI']]);
  e.configurar('MODO', 'real');
  e.g.ejecutar();
  assert.equal(e.filas('Reglas')[0][2], 'Promociones y redes', 'la hoja muestra nombres, no identificadores');
  const run = e.filas('Registro')[0][1];
  fila(e, 'Promociones y redes')[0] = 'Publicidad';
  e.g.ejecutar();
  assert.ok(e.hilos.every((h) => etiquetas(h).join() === 'Tamiz/Publicidad'));
  assert.equal(e.filas('Reglas')[0][2], 'Publicidad');
  assert.equal(e.g.leerConfig_().reglas[0].category, 'promociones_redes');
  e.g.deshacerEjecucion_(run);
  assert.ok(e.hilos.every((h) => h._et.size === 0 && h._bandeja));
});

test('el resumen sigue el orden, la prioridad y el detalle elegidos', () => {
  const e = con(copia(), { 'Pagos y compras': { 2: 'Alta', 4: 'Lista' }, 'Proceso activo': { 2: 'Media', 4: 'Solo cantidad' }, 'Promociones y redes': { 4: 'No' } });
  e.configurar('MODO', 'real');
  e.g.ejecutar();
  e.g.enviarResumen();
  const html = e.enviados[0].htmlBody;
  assert.match(html, /<h3>Pagos y compras \(/);
  assert.match(html, /Además: [^<]*Proceso activo, \d/);
  assert.doesNotMatch(html, /Promociones y redes/);
  assert.ok(html.indexOf('Pagos y compras (') < html.indexOf('Alertas de empleo que encajan'));
});

function servicio(responder) {
  const pedidos = [];
  let version = '';
  return {
    pedidos,
    api: (url, op) => {
      const ruta = new URL(url).pathname;
      const datos = op.payload ? JSON.parse(op.payload) : null;
      pedidos.push({ metodo: op.method, ruta, datos, crudo: op.payload || '' });
      if (ruta === '/v1/categories') version = datos.version;
      const r = responder && responder(ruta, datos);
      return r || { codigo: 200, datos: ruta === '/v1/sync' ? { rules: [], corrections: [], undo_runs: [], retry: [], categories_version: version } : { results: [] } };
    },
  };
}
const codigo = (x = {}) => 'tamiz1.' + Buffer.from(JSON.stringify({ url: 'https://api.example', account: 'segunda', secret: 'k'.repeat(64), ...x })).toString('base64');

test('un solo código conecta la cuenta y envía sus categorías', () => {
  const s = servicio();
  const e = crearEntorno([], { api: s.api, respuesta: codigo() });
  e.g.conectarServicio();
  assert.match(e.avisos.at(-1), /reconoce la cuenta segunda/);
  const cfg = e.g.leerConfig_();
  assert.deepEqual([cfg.usarApi, cfg.apiUrl, cfg.cuenta], [true, 'https://api.example', 'segunda']);
  assert.ok(!JSON.stringify(e.libro.Config._d).includes('kkkk'), 'la clave no queda en la hoja');
  const envio = s.pedidos.find((p) => p.ruta === '/v1/categories');
  assert.equal(envio.metodo, 'put');
  assert.deepEqual(Object.keys(envio.datos.categories[0]).sort(), ['activa', 'archivar', 'descripcion', 'id', 'nombre', 'prioridad', 'solo_reglas']);
  const n = s.pedidos.length;
  e.g.ejecutar();
  assert.ok(!s.pedidos.slice(n).some((p) => p.ruta === '/v1/categories'), 'sin cambios no se vuelven a enviar');
});

test('un código dañado o rechazado deja todo como estaba', () => {
  const s = servicio((ruta) => (ruta === '/v1/sync' ? { codigo: 401, datos: {} } : null));
  const opciones = { api: s.api, respuesta: codigo().slice(0, -30) };
  const e = crearEntorno([], opciones);
  e.g.conectarServicio();
  assert.match(e.avisos.at(-1), /incompleto/);
  for (const malo of [codigo({ url: 'http://api.example' }), codigo({ url: 'https://api.example/x?y' }), codigo({ secret: 'corta' })]) {
    opciones.respuesta = malo;
    e.g.conectarServicio();
    assert.match(e.avisos.at(-1), /incompleto/);
  }
  assert.equal(s.pedidos.length, 0);
  opciones.respuesta = codigo();
  e.g.conectarServicio();
  assert.match(e.avisos.at(-1), /No se guardó/);
  assert.equal(e.props.API_CLAVE, undefined);
  assert.equal(e.g.leerConfig_().usarApi, false);
});

const muestra = () => {
  const x = [];
  const poner = (n, de, asunto, dias, extra) => { for (let i = 0; i < n; i++) x.push({ id: x.length + 1, de, asunto: asunto + ' ' + 'abcdefghij'[i % 10], cuerpo: 'CUERPO SECRETO', _dias: dias, ...extra }); };
  poner(6, 'Aerolínea Sol <reservas@sol.example>', 'Tu reserva está lista', 5, { baja: '<mailto:b@sol.example>, <https://sol.example/baja?u=1>' });
  poner(4, 'Hotel Mar <info@mar.example>', 'Confirmación de alojamiento', 100);
  poner(1, 'Rara <x@rara.example>', 'Algo suelto', 40);
  poner(2, 'EPS <citas@famisanar.com.co>', 'Tu cita médica', 8);
  poner(5, 'LinkedIn <jobalerts-noreply@linkedin.com>', '12 nuevos empleos', 9, { baja: '<mailto:x@linkedin.com>' });
  poner(3, 'Marta Gómez <marta@gmail.com>', 'Fotos del paseo de Marta', 12);
  return x;
};

function analizar(responder, cambios) {
  const s = servicio(responder);
  const opciones = { api: s.api, respuesta: '300' };
  const e = con(muestra(), cambios, opciones);
  e.hilos.forEach((h) => { h._fecha = Date.now() - h._mensajes[0]._dias * DIA; });
  e.props.API_CLAVE = 'k'.repeat(40);
  ['USAR_API:SI', 'CUENTA:personal'].forEach((x) => e.configurar(...x.split(':')));
  e.configurar('API_URL', 'https://api.example');
  return { ...e, s, opciones };
}
const sugiere = (ruta, d) => (ruta !== '/v1/suggest' ? null : { codigo: 200, datos: d.stage === 'propose' ?
  { categories: [{ name: 'Viajes', description: 'Reservas y alojamiento', priority: 'media' }, { name: 'Sueltos', description: 'x', priority: 'baja' }] } :
  { assignments: d.groups.map((g) => ({ id: g.id, name: g.domain === 'rara.example' ? 'Sueltos' : g.domain === 'gmail.com' ? '' : 'Viajes' })) } });

test('analizar no cambia el correo, no envía cuerpos ni direcciones y propone categorías', () => {
  const e = analizar(sugiere);
  const antes = e.foto();
  e.g.analizarCorreo();
  assert.equal(e.foto(), antes);
  assert.match(e.avisos.at(-1), /21 correos analizados/);
  const enviado = e.s.pedidos.filter((p) => p.ruta === '/v1/suggest').map((p) => p.crudo).join();
  for (const no of ['CUERPO', '@', 'famisanar', 'Marta', 'jobalerts', 'médica', 'gmail', 'paseo']) assert.ok(!enviado.includes(no), no);
  const filas = e.filas('Sugerencias').filter((f) => f[0] === 'Agregar');
  assert.deepEqual(filas.map((f) => [f[1], f[4], f[6], f[8]]), [['Viajes', 'Nunca', 10, 'sol.example, mar.example'], ['Personas', 'Nunca', 3, '']], 'Personas sale sin preguntar a la IA; la de un solo correo se descarta');
  assert.equal(e.filas('Sugerencias').find((f) => f[1] === 'Alertas de empleo')[6], 5, 'cuenta lo que ya resuelven las reglas');
  assert.match(e.avisos.at(-1), /encaja el 95 %/);
  const bajas = e.filas('Suscripciones');
  assert.deepEqual(bajas.map((f) => f[1]).sort(), ['jobalerts-noreply@linkedin.com', 'reservas@sol.example']);
  assert.equal(bajas.find((f) => f[1] === 'reservas@sol.example')[6], 'https://sol.example/baja?u=1');
  assert.match(bajas.find((f) => f[1].startsWith('jobalerts'))[6], /Desde Gmail/);
});

test('aplicar sugerencias crea categorías que no archivan y sus reglas', () => {
  const e = analizar(sugiere);
  e.g.analizarCorreo();
  e.g.aplicarSugerencias();
  const nueva = fila(e, 'Viajes');
  assert.deepEqual([nueva[3], nueva[7], nueva[8]], ['Nunca', 'SI', 'viajes']);
  assert.deepEqual(e.filas('Reglas'), [['sol.example', '', 'Viajes', 'SI'], ['mar.example', '', 'Viajes', 'SI']]);
  e.g.aplicarSugerencias();
  assert.match(e.avisos.at(-1), /No hay sugerencias/);
  e.g.ejecutar();
  const sim = e.filas('Simulacion').filter((f) => f[1].includes('sol.example'));
  assert.ok(sim.length && sim.every((f) => f[3] === 'Viajes' && f[4] === 'Etiquetar y dejar en bandeja'));
});

test('unir pide destino y una regla que archiva queda apagada', () => {
  const e = analizar(sugiere);
  e.g.analizarCorreo();
  const f = e.filas('Sugerencias')[0];
  f[0] = 'Unir';
  e.g.aplicarSugerencias();
  assert.match(e.avisos.at(-1), /Falta elegir/);
  assert.equal(e.filas('Reglas').length, 0);
  f[5] = 'Promociones y redes';
  e.g.aplicarSugerencias();
  assert.ok(!fila(e, 'Viajes'));
  assert.deepEqual(e.filas('Reglas').map((r) => [r[2], r[3]]), [['Promociones y redes', 'NO'], ['Promociones y redes', 'NO']]);
  assert.equal(e.g.leerConfig_().reglas.length, 0);
});

test('si la IA falla o no está conectada, las suscripciones salen igual', () => {
  const e = analizar((ruta) => (ruta === '/v1/suggest' ? { codigo: 422, datos: {} } : null));
  e.g.analizarCorreo();
  assert.match(e.avisos.at(-1), /No se pudieron sugerir/);
  assert.equal(e.filas('Suscripciones').length, 2);
  e.configurar('USAR_API', 'NO');
  e.g.analizarCorreo();
  assert.match(e.avisos.at(-1), /hace falta la IA/);
});

test('cada opción del menú existe', () => {
  const e = crearEntorno([]);
  e.g.onOpen();
  assert.ok(e.elementos.length > 14);
  e.elementos.forEach(([titulo, f]) => assert.equal(typeof e.g[f], 'function', titulo));
});

test('para una categoría que ya existe solo propone reglas, y nunca si archiva', () => {
  const e = analizar((ruta, d) => (ruta !== '/v1/suggest' ? null : { codigo: 200, datos: d.stage === 'propose' ? { categories: [] } :
    { assignments: d.groups.map((g) => ({ id: g.id, name: g.domain === 'mar.example' ? 'Promociones y redes' : 'Estudio y becas' })) } }));
  e.configurar('ENVIAR_PERSONALES', 'SI');
  e.g.analizarCorreo();
  assert.match(e.avisos.at(-1), /no sugiero ninguna nueva/);
  const f = Object.fromEntries(e.filas('Sugerencias').map((x) => [x[1], x]));
  assert.deepEqual([f['Estudio y becas'][0], f['Estudio y becas'][8]], ['Solo reglas', 'sol.example']);
  assert.deepEqual([f['Promociones y redes'][0], f['Promociones y redes'][8]], ['Ya la tienes', '']);
  const antes = e.filas('Categorias').length;
  e.g.aplicarSugerencias();
  assert.equal(e.filas('Categorias').length, antes);
  assert.deepEqual(e.filas('Reglas'), [['sol.example', '', 'Estudio y becas', 'SI']]);
});

test('aprobar una categoría conocida la enciende sin archivar y con su identificador', () => {
  const e = analizar((ruta, d) => (ruta !== '/v1/suggest' ? null : { codigo: 200, datos: d.stage === 'propose' ?
    { categories: [{ name: 'Promociones y redes', description: 'x', priority: 'media' }, { name: 'Viajes y eventos', description: 'y', priority: 'alta' }] } :
    { assignments: d.groups.map((g) => ({ id: g.id, name: g.domain === 'mar.example' ? 'Promociones y redes' : 'Viajes y eventos' })) } }), { 'Promociones y redes': { 7: 'NO' } });
  e.configurar('ENVIAR_PERSONALES', 'SI');
  e.g.analizarCorreo();
  const pedido = e.s.pedidos.find((p) => p.ruta === '/v1/suggest').datos;
  const nombres = pedido.library.map((c) => c.name);
  assert.ok(nombres.includes('Promociones y redes') && nombres.includes('Viajes y eventos') && !nombres.includes('Alertas de empleo'));
  e.g.aplicarSugerencias();
  assert.match(e.avisos.at(-1), /^2 categorías nuevas/);
  assert.equal(e.filas('Categorias').filter((f) => f[0] === 'Promociones y redes').length, 1);
  assert.deepEqual([2, 3, 7, 8].map((i) => fila(e, 'Promociones y redes')[i]), ['Media', 'Nunca', 'SI', 'promociones_redes']);
  assert.deepEqual([2, 3, 7, 8].map((i) => fila(e, 'Viajes y eventos')[i]), ['Alta', 'Nunca', 'SI', 'viajes_eventos']);
});
