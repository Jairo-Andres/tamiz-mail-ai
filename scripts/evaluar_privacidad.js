/**
 * Mide qué sale de Google con datos/privacidad.txt, sin IA.
 *
 * Uso: node scripts/evaluar_privacidad.js            resumen
 *      node scripts/evaluar_privacidad.js --detalle  además, los fallos de la mitad de desarrollo
 *      node scripts/evaluar_privacidad.js --tabla    en Markdown, para docs/evaluacion.md
 */
const { evaluar } = require('./evaluar.js');

const SENSIBLES = ['salud', 'seguridad_cuentas'];

function resumir(xs) {
  const de = (ys, f) => ys.filter(f).length + ' de ' + ys.length;
  const sale = xs.filter((x) => x.via === 'ia');
  const datos = (ys) => ys.reduce((n, x) => n + x.datos.length, 0);
  return {
    'Salud detectada en Google': de(xs.filter((x) => x.clase === 'salud'), (x) => x.via === 'sensible'),
    'Seguridad detectada en Google': de(xs.filter((x) => x.clase === 'seguridad_cuentas'), (x) => x.via === 'sensible'),
    'Salud o seguridad que llega a la IA': de(xs.filter((x) => SENSIBLES.includes(x.clase)), (x) => x.via === 'ia'),
    'Correos corrientes tratados como sensibles': de(xs.filter((x) => !SENSIBLES.includes(x.clase)), (x) => x.via === 'sensible'),
    'Datos personales sin ocultar en lo que llega a la IA': sale.reduce((n, x) => n + x.fugas.length, 0) + ' de ' + datos(sale),
    'Datos personales sin ocultar en todos los correos': xs.reduce((n, x) => n + x.fugas.length, 0) + ' de ' + datos(xs),
    'Detenidos por un control': de(xs, (x) => x.via === 'revision'),
  };
}

module.exports = { resumir, SENSIBLES };

if (require.main === module) {
  const xs = evaluar('privacidad.txt');
  if (process.argv.includes('--tabla')) {
    const partes = [resumir(xs.filter((x) => !x.reserva)), resumir(evaluar('privacidad_ajuste.txt')), resumir(xs.filter((x) => x.reserva))];
    console.log(['| Medida | Desarrollo | Segundo lote | Reserva |', '| --- | --- | --- | --- |']
      .concat(Object.keys(partes[0]).map((k) => '| ' + [k].concat(partes.map((p) => p[k])).join(' | ') + ' |')).join('\n'));
    return;
  }
  const dev = resumir(xs.filter((x) => !x.reserva));
  const res = resumir(xs.filter((x) => x.reserva));
  console.table(Object.fromEntries(Object.keys(res).map((k) => [k, { desarrollo: dev[k], reserva: res[k] }])));
  if (process.argv.includes('--detalle')) {
    xs.filter((x) => !x.reserva).forEach((x) => {
      const sensible = SENSIBLES.includes(x.clase);
      if (sensible !== (x.via === 'sensible')) console.log(sensible ? 'NO DETECTADO' : 'DE MÁS', x.n, x.via, '|', x.clase, '|', x.de, '|', x.asunto, '|', x.cuerpo);
      if (x.fugas.length) console.log('FUGA', x.n, x.via, x.fugas.join(', '), '|', x.de, '|', x.subject, '|', x.snippet);
    });
  }
}
