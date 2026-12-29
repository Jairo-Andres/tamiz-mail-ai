const test = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const { crearEntorno, CORREOS } = require('./google_falso');
const { evaluar, importante } = require('../../scripts/evaluar.js');
const { g } = crearEntorno([]);

const correo = (c) => ({ de: c.de, asunto: c.asunto, texto: c.cuerpo });

for (const c of CORREOS) {
  test(`correo ${c.id}: ${c.asunto} (${c.via})`, () => {
    const s = g.detectarSensible(correo(c));
    const r = s || g.clasificarPorReglas(correo(c), []);
    if (c.via === 'sensible') {
      assert.equal(s && s.category, c.categoria);
    } else if (c.via === 'regla') {
      assert.equal(s, null, 'no debía marcarse como sensible');
      assert.equal(r && r.category, c.categoria);
    } else {
      assert.equal(r, null, 'las reglas no deben adivinar: ' + JSON.stringify(r));
    }
  });
}

test('un dominio parecido no hereda las reglas del real', () => {
  assert.equal(g.coincideDominio('falso-linkedin.com', 'linkedin.com'), false);
  assert.equal(g.coincideDominio('linkedin.com.malo.example', 'linkedin.com'), false);
  assert.equal(g.coincideDominio('mail.linkedin.com', 'linkedin.com'), true);
  assert.equal(g.dominioDe('"no-reply@linkedin.com" <x@malo.example>'), 'malo.example');
});

test('las reglas propias van antes y pueden exigir una palabra del asunto', () => {
  const propias = [{ id: 1, domain: 'platzi.com', subject_contains: 'becas', category: 'estudio_becas' }];
  assert.equal(g.clasificarPorReglas({ de: 'a@platzi.com', asunto: 'Becas abiertas', texto: '' }, propias).category, 'estudio_becas');
  assert.equal(g.clasificarPorReglas({ de: 'a@platzi.com', asunto: 'Oferta', texto: '' }, propias).category, 'promociones_redes');
  assert.equal(g.clasificarPorReglas({ de: 'a@x.example', asunto: 'Hola', texto: '' }, [{ id: 2, category: 'salud' }]), null, 'una regla vacía no aplica a todo');
});

test('no se archiva si respondí, tiene estrella o el remitente está protegido', () => {
  const base = { de: 'Platzi <hola@platzi.com>' };
  assert.equal(g.debeArchivar('promociones_redes', base, []), true);
  assert.equal(g.debeArchivar('promociones_redes', { ...base, respondido: true }, []), false);
  assert.equal(g.debeArchivar('promociones_redes', { ...base, estrella: true }, []), false);
  assert.equal(g.debeArchivar('promociones_redes', base, ['platzi.com']), false);
  assert.equal(g.debeArchivar('promociones_redes', base, ['hola@platzi.com']), false);
  assert.equal(g.debeArchivar('promociones_redes', base, ['otra@platzi.com']), true);
  assert.equal(g.debeArchivar('inventada', base, []), false);
});

test('el resumen descarta practicantes y respeta los intereses', () => {
  assert.equal(g.alertaEncaja('Ofertas de empleo: Practicante de sistemas', [], ['practicante']), false);
  assert.equal(g.alertaEncaja('Desarrollador Python', ['python'], ['practicante']), true);
  assert.equal(g.alertaEncaja('Vendedor', ['python'], []), false);
});

test('casos vistos en la primera simulación', () => {
  const cat = (de, asunto) => (g.detectarSensible({ de, asunto, texto: '' }) || g.clasificarPorReglas({ de, asunto, texto: '' }) || {}).category;
  assert.equal(cat('Google <noreply-accounts@google.com>', 'Has compartido algunos datos de tu cuenta'), 'seguridad_cuentas');
  assert.equal(cat('Computrabajo <alertas@computrabajo.com>', 'Aquí está tu Perfect Match semanal'), 'alertas_empleo');
  assert.equal(cat('Computrabajo <alertas@computrabajo.com>', '¿La empresa Uno Dos S.A.S. se comunicó contigo?'), 'postulaciones_enviadas');
  assert.equal(cat('Computrabajo <x@computrabajo.com>', '¿La empresa se comunicó contigo?'), 'postulaciones_enviadas');
  assert.equal(cat('Alertas <jobalerts-noreply@linkedin.com>', 'Analista en Empresa'), 'alertas_empleo');
  assert.equal(cat('LinkedIn <jobs-noreply@linkedin.com>', 'Camilo, se ha enviado tu solicitud a Empresa'), 'postulaciones_enviadas');
  assert.equal(cat('Baloto <x@baloto.com>', 'Tienes 1 premio por cobrar en línea'), 'pagos_compras');
  assert.equal(cat('Baloto <x@baloto.com>', 'Acumulado de esta semana'), undefined);
  assert.equal(cat('LinkedIn <jobs-noreply@linkedin.com>', 'Analista en Empresa'), undefined, 'este remitente también confirma solicitudes');
  assert.equal(cat('Falso <alertas@computrabajo.com.malo.example>', 'Hola'), undefined);
});

const regla = (de, asunto, texto) => (g.clasificarPorReglas({ de, asunto, texto: texto || '' }) || {}).category;

test('una confirmación se archiva solo si no pide ni rechaza nada', () => {
  const de = 'Lever <no-reply@hire.lever.co>';
  assert.equal(regla(de, 'Thanks for applying to Uno', 'We review every application.'), 'postulaciones_enviadas');
  assert.equal(regla(de, 'Thanks for applying to Uno', 'Unfortunately we have filled this position.'), 'proceso_activo');
  assert.notEqual(regla(de, 'Thanks for applying to Uno', 'Please complete the form by Friday.'), 'postulaciones_enviadas');
});

test('la publicidad necesita dos señales y que nada pida atención', () => {
  assert.equal(regla('Moda <news@moda.example>', 'Rebajas', '40 % de descuento'), 'promociones_redes');
  assert.equal(regla('Moda <hola@moda.example>', 'Un descuento', 'Te lo contamos'), undefined, 'una sola señal');
  assert.equal(regla('Vuelos <news@vuelos.example>', 'Cambio en tu vuelo', '40 % de descuento en el próximo'), undefined, 'pide atención');
  assert.equal(regla('Leo Paz <lpaz@oficina.example>', 'La moto', 'Te hago descuento, mitad de precio'), undefined, 'lo escribe una persona');
});

test('un proceso necesita contexto de empleo', () => {
  assert.equal(regla('Leo Paz <lpaz@uno.example>', 'Tu candidatura', 'Queremos avanzar contigo'), 'proceso_activo');
  assert.equal(regla('LinkedIn <messages-noreply@linkedin.com>', 'Mensaje nuevo', '¿Podemos hablar? Vendo seguros'), undefined);
});

test('usa la categoría más específica que tenga la cuenta', () => {
  const luz = ['Luz <info@luz.example>', 'Recordatorio de pago', 'Tu recibo de energía ya está listo'];
  assert.equal(regla(...luz), 'pagos_compras');
  const { g: otro } = crearEntorno([]);
  vm.runInContext('CATEGORIAS = CATEGORIAS_BASE.concat(CATEGORIAS_EXTRA)', otro);
  assert.equal(otro.clasificarPorReglas({ de: luz[0], asunto: luz[1], texto: luz[2] }, []).category, 'facturas_servicios');
});

test('las reglas resuelven sin IA y no archivan nada importante en ningún lote', () => {
  const reserva = evaluar().filter((x) => x.reserva);
  assert.ok(reserva.filter((x) => x.via === 'regla' || x.via === 'sensible').length >= 65);
  for (const archivo of ['evaluacion.txt', 'ajuste_reglas.txt', 'privacidad.txt', 'privacidad_ajuste.txt']) {
    // “trampa” reúne publicidad y avisos que imitan otra cosa: ahí archivar puede estar bien.
    assert.equal(evaluar(archivo).filter((x) => x.archiva && importante(x) && x.clase !== 'trampa').length, 0, archivo);
  }
});
