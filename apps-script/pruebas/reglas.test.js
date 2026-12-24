const test = require('node:test');
const assert = require('node:assert/strict');
const { crearEntorno, CORREOS } = require('./google_falso');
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
