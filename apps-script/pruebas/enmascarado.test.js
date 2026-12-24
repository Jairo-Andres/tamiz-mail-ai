const test = require('node:test');
const assert = require('node:assert/strict');
const { crearEntorno, CORREOS } = require('./google_falso');
const { g } = crearEntorno([]);
const m = (t, nombres) => g.enmascarar(t, { nombres }).texto;

const casos = [
  ['Escríbeme a ana.perez+cv@correo.example hoy', ['ana.perez', 'correo.example']],
  ['Mi número es 310 555 0142 o +57 (601) 555-01-42', ['310', '0142', '601']],
  ['Vivo en la Calle 45 # 12-34 apto 501', ['45 #', '12-34']],
  ['Cra. 7 No. 71-21 Torre B', ['71-21']],
  ['Cédula 1.020.555.013', ['1.020']],
  ['Entra a https://x.example/t?token=abc123 ya', ['x.example', 'abc123']],
  ['Hola Yesenia, ¿cómo vas?', ['Yesenia']],
  ['Mi nombre es Rigoberto Cuéllar', ['Rigoberto', 'Cuéllar']],
  ['Habló María Fernanda de la Hoz con el equipo', ['María', 'Hoz']],
  ['Gracias.\nYurani Benavides\nCoordinadora', ['Yurani', 'Benavides']],
  ['Total: $84.300 COP', ['84.300']],
  ['Guía AB123456CO', ['AB123456CO']],
  ['Pedido 45 88 12 90', ['88 12']],
  ['Escribe a pe\u200bdro@correo.example', ['correo.example']],
];
for (const [texto, ocultos] of casos) {
  test('oculta: ' + texto.replace(/\n/g, ' / '), () => {
    const r = m(texto);
    ocultos.forEach((o) => assert.ok(!r.includes(o), r));
    assert.equal(g.quedanDatos(r.replace(/C[ée]dula/g, '')), '');
  });
}

test('oculta los nombres propios configurados, con o sin tilde', () => {
  assert.equal(m('Zoraida Ñáñez y ZORAIDA', ['Zoraida', 'Ñáñez']), '[PERSONA] [PERSONA] y [PERSONA]');
});

test('no destruye el texto útil para clasificar', () => {
  const t = 'Desarrollador backend con Python, 48 horas para la prueba técnica en 2027';
  assert.equal(m(t), t);
});

test('ante la duda no se envía', () => {
  assert.notEqual(g.quedanDatos('tu clave nueva'), '');
  assert.notEqual(g.quedanDatos('alguien@algo'), '');
  assert.notEqual(g.quedanDatos('12345'), '');
  assert.equal(g.prepararParaApi({ de: 'x@y.example', asunto: 'Aviso', texto: 'Adjunta tu pasaporte' }, []).problema !== '', true);
});

test('restaurar devuelve los datos solo con el mapa local', () => {
  const r = g.enmascarar('Hola Laura Méndez, llama al 310 555 0142', { numerar: true });
  assert.equal(r.texto, 'Hola [PERSONA_1], llama al [TELEFONO_1]');
  assert.equal(g.restaurar('Gracias, [PERSONA_1]. [PERSONA_9] [constructor_1]', r.mapa), 'Gracias, Laura Méndez. [PERSONA_9] [constructor_1]');
});

test('ningún dato personal de los 50 correos queda en lo que se enviaría', () => {
  const datos = ['Laura', 'Méndez', '310 555', 'Marta', 'Salazar', 'Daniela', 'Ruiz', 'Juan', '1.020', '4821', '482913', '771204', 'https', '@'];
  for (const c of CORREOS.filter((x) => !['sensible'].includes(x.via))) {
    const e = g.prepararParaApi({ de: c.de, asunto: c.asunto, texto: c.cuerpo }, ['Camilo']);
    if (e.problema) continue;
    datos.concat('Camilo').forEach((d) => assert.ok(!(e.subject + e.snippet).includes(d), `${c.id}: ${d}`));
  }
});
