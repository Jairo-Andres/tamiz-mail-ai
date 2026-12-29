const test = require('node:test');
const assert = require('node:assert/strict');
const { crearEntorno } = require('./google_falso');
const { evaluar } = require('../../scripts/evaluar.js');
const { SENSIBLES } = require('../../scripts/evaluar_privacidad.js');
const { g } = crearEntorno([]);
const correo = (de, asunto, texto) => ({ de, dominio: g.dominioDe(de), asunto, texto: texto || '' });
const sensible = (...x) => (g.detectarSensible(correo(...x)) || {}).category;

test('reconoce salud y seguridad dichas de varias formas', () => {
  assert.equal(sensible('Microsoft <x@accountprotection.microsoft.com>', 'Código de un solo uso', 'Es 771204.'), 'seguridad_cuentas');
  assert.equal(sensible('Tienda <x@tienda.example>', '4821 es tu código para entrar'), 'seguridad_cuentas');
  assert.equal(sensible('Nube <x@nube.example>', 'New device added to your account'), 'seguridad_cuentas');
  assert.equal(sensible('Ana <ana@oficina.example>', 'No voy mañana', 'Me hicieron una ecografía'), 'salud');
  assert.equal(sensible('Ana <ana@oficina.example>', 'No voy mañana', 'El médico me dio una orden para un examen'), 'salud');
});

test('una vacante en una clínica, un curso o una reserva no son salud ni seguridad', () => {
  assert.equal(sensible('Clínica Sol <seleccion@clinicasol.example>', 'Vacante: analista de datos', 'Revisamos tu hoja de vida'), undefined);
  assert.equal(sensible('Talento <x@empresa.example>', 'Examen médico de ingreso', 'Debes presentarte el lunes'), undefined);
  assert.equal(sensible('Escuela <x@escuela.example>', 'Curso de ciberseguridad', 'Aprende autenticación en dos pasos'), undefined);
  assert.equal(sensible('Aerolínea <x@aero.example>', 'Tu reserva está confirmada', 'Usa el código KX7P2Q para el check-in'), undefined);
  assert.equal(sensible('Tienda <x@tienda.example>', 'Tu código de descuento', 'Ingresa SOL2027 y ahorra 20 %'), undefined);
  assert.equal(sensible('Clínica Sol <seleccion@clinicasol.example>', 'Hola', 'Tu historia clínica está lista'), 'salud');
});

test('el mensaje de una persona no va a la IA, salvo que hable de empleo', () => {
  const de = 'Marta Ríos <marta.rios@gmail.com>';
  assert.equal(g.decidirPersonal(correo(de, 'Te cuento algo', 'No le digas a nadie')).category, 'por_revisar');
  assert.equal(g.decidirPersonal(correo(de, 'Una vacante', 'Me gustaría agendar una entrevista contigo')), null);
  assert.equal(g.decidirPersonal(correo('Tienda <ventas.sol@gmail.com>', 'Catálogo')), null);
  assert.equal(g.decidirPersonal(correo('Banco <x@gmail.com.malo.example>', 'Hola')), null);
});

test('oculta tratos, viviendas, tarjetas, usuarios y nacimientos', () => {
  const m = (t, nombres) => g.enmascarar(t, { nombres }).texto;
  assert.equal(m('Pregunta a la profe Xochitl'), 'Pregunta a la profe [PERSONA]');
  assert.equal(m('Vive en Conjunto Los Guayacanes, torre 2 apto 502'), 'Vive en [DIRECCION], [DIRECCION]');
  assert.equal(m('tarjeta terminada en 6630'), 'tarjeta terminada en [NUMERO]');
  assert.equal(m('tarjeta *4412'), 'tarjeta *[NUMERO]');
  assert.equal(m('perfil cami_data y @cami.o'), 'perfil [USUARIO] y [USUARIO]');
  assert.equal(m('nació el 14 de marzo de 1996'), 'nació el [FECHA]');
  assert.equal(m('entrevista el 5 de enero de 2027 a las 10:00'), 'entrevista el 5 de enero de 2027 a las 10:00');
  assert.equal(m('perfil ortegondev', ['Ortegón']), 'perfil [USUARIO]');
});

test('un correo muy largo no lo vuelve lento', () => {
  for (const trozo of ['tu cuenta ', 'Ana de la ', '1 2 ', 'aa.bb_', 'codigo de ', 'Torre 1, ', 'x*']) {
    const texto = trozo.repeat(Math.ceil(25000 / trozo.length));
    const inicio = Date.now();
    g.detectarSensible(correo('A <a@b.example>', 'x', texto));
    g.prepararParaApi(correo('A <a@b.example>', 'x', texto), ['Camilo']);
    assert.ok(Date.now() - inicio < 1500, trozo + ': ' + (Date.now() - inicio) + ' ms');
  }
});

test('reconoce avisos de una cuenta que no dicen código ni contraseña', () => {
  assert.equal(sensible('App <no-reply@app.example>', 'Cambiamos el teléfono de tu cuenta', 'Ya no usaremos el anterior'), 'seguridad_cuentas');
  assert.equal(sensible('App <no-reply@app.example>', '804215'), 'seguridad_cuentas');
  assert.equal(sensible('Computrabajo <avisos@computrabajo.com>', 'Cambiaste el correo de tu cuenta'), 'seguridad_cuentas');
  assert.equal(sensible('Hotel <no-reply@hotel.example>', 'Your stay is confirmed', 'Confirmation number 48201177, PIN 3391'), undefined);
  assert.equal(sensible('Tienda <no-reply@tienda.example>', 'Actualizamos el número de guía', 'Tu envío sigue en camino'), undefined);
});

test('reconoce dolencias, y no confunde palabras parecidas', () => {
  assert.equal(sensible('Leo Paz <lpaz@oficina.example>', 'Hoy no voy', 'Me duele mucho la espalda'), 'salud');
  assert.equal(sensible('Leo Paz <lpaz@oficina.example>', 'Hoy no voy', 'I twisted my ankle'), 'salud');
  assert.equal(sensible('Teatro <info@teatro.example>', 'El fantasma de la ópera', 'Función el sábado'), undefined, '“fantasma” no es asma');
});

test('lo que alguien cuenta en confianza no sale, y el mismo texto de un sistema no cuenta', () => {
  const texto = 'No le cuentes a nadie, pero no estoy durmiendo';
  assert.deepEqual({ ...g.detectarSensible(correo('Leo Paz <lpaz@oficina.example>', 'Hola', texto)) }, { category: 'por_revisar', reason: 'Parece un asunto íntimo', source: 'sensible' });
  assert.equal(sensible('Series <info@series.example>', 'Hola', texto), undefined);
  assert.equal(sensible('Leo Paz <lpaz@oficina.example>', 'Acta', 'Adjunto el acta de la reunión'), undefined);
});

test('oculta los nombres que no están en ninguna lista', () => {
  const m = (t) => g.enmascarar(t).texto;
  assert.equal(m('Le pedí a Xiloé que viniera'), 'Le pedí a [NOMBRE] que viniera');
  assert.equal(m('la guardamos a nombre de yamile epieyú'), 'la guardamos a nombre de [PERSONA]');
  assert.equal(m('El cargo es Desarrollador Python en Bogotá'), 'El cargo es Desarrollador Python en Bogotá');
  assert.equal(m('pagas $4.800.000. Responde hoy'), 'pagas [MONTO]. Responde hoy');
});

// Límites para que un cambio futuro no empeore lo medido en docs/evaluacion.md.
test('la medición de privacidad no retrocede', () => {
  const xs = evaluar('privacidad.txt').filter((x) => x.reserva);
  const sale = xs.filter((x) => x.via === 'ia');
  assert.ok(sale.filter((x) => SENSIBLES.includes(x.clase)).length <= 2);
  assert.ok(sale.reduce((n, x) => n + x.fugas.length, 0) <= 2);
});
