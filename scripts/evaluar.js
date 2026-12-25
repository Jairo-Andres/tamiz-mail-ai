/**
 * Mide reglas, enmascarado y etapas con datos/evaluacion.txt, sin IA.
 *
 * Uso: node scripts/evaluar.js            resumen
 *      node scripts/evaluar.js --detalle  además, los fallos de la mitad de desarrollo
 *      node scripts/evaluar.js --json     un correo por elemento, para evaluar_llm.py
 */
const fs = require('node:fs');
const path = require('node:path');
const { crearEntorno } = require('../apps-script/pruebas/google_falso.js');

const ETAPAS = ['en_proceso', 'entrevista', 'prueba', 'rechazo', 'oferta'];
const limpiar = (t) => t.replace(/\{\{|\}\}|[«»‹›]/g, '');
const entre = (t, a, b) => [...t.matchAll(new RegExp(a + '(.+?)' + b, 'g'))].map((m) => limpiar(m[1]));

function leer(archivo) {
  return fs.readFileSync(path.join(__dirname, '..', 'datos', archivo || 'evaluacion.txt'), 'utf8').split('\n')
    .filter((x) => x && !x.startsWith('#'))
    .map((linea, i) => {
      const [clase, de, asunto, cuerpo] = linea.split(' ~ ');
      const todo = [de, asunto, cuerpo].join('\n');
      return {
        n: i + 1, reserva: i % 2 === 1, clase,
        esperada: ETAPAS.includes(clase) ? 'proceso_activo' : clase,
        etapa: ETAPAS.includes(clase) ? clase : '',
        // En los datos, los correos gratuitos llevan .example para no escribirle a nadie real.
        de: limpiar(de).replace(/@(gmail|hotmail|outlook|yahoo|icloud|proton|aol)\.example>/, (m, x) => '@' + x + (x === 'proton' ? '.me>' : '.com>')), asunto: limpiar(asunto), cuerpo: limpiar(cuerpo),
        datos: entre(asunto + '\n' + cuerpo, '\\{\\{', '\\}\\}'),
        empresa: entre(todo, '«', '»')[0] || '', cargo: entre(todo, '‹', '›')[0] || '',
      };
    });
}

/** Un nombre se escapa si queda cualquiera de sus palabras; lo demás, si queda entero. */
function seEscapa(dato, texto) {
  const partes = /\d|@/.test(dato) ? [dato] : dato.split(/\s+/).filter((p) => p.length > 3 && !/^(don|doña|profe|edificio|conjunto|vereda|finca|barrio)$/i.test(p));
  return partes.some((p) => texto.includes(p));
}

function evaluar(archivo) {
  const { g } = crearEntorno([]);
  return leer(archivo).map((c) => {
    const correo = { de: c.de, dominio: g.dominioDe(c.de), asunto: c.asunto, texto: c.cuerpo };
    const d = g.detectarSensible(correo) || g.clasificarPorReglas(correo, []) || (g.decidirPersonal ? g.decidirPersonal(correo) : null);
    const envio = g.prepararParaApi(correo, ['Camilo', 'Ortegón']);
    const texto = envio.subject + '\n' + envio.snippet;
    const cat = d && g.categoriaPorId(d.category);
    return {
      ...c, via: d ? d.source : envio.problema ? 'revision' : 'ia', categoria: d ? d.category : '', regla: (d && d.rule) || '',
      archiva: !!(cat && cat.archivar), domain: correo.dominio, subject: envio.subject, snippet: envio.snippet,
      indicio: g.hayIndicioDeProceso(correo), fugas: c.datos.filter((x) => seEscapa(x, texto)),
      leido: g.leerPostulacion ? g.leerPostulacion(correo, 'proceso_activo') : null,
    };
  });
}

const importante = (x) => !['postulaciones_enviadas', 'alertas_empleo', 'promociones_redes'].includes(x.esperada);

function resumir(xs) {
  const fijos = xs.filter((x) => x.via === 'sensible' || x.via === 'regla');
  const datos = xs.reduce((n, x) => n + x.datos.length, 0);
  return {
    correos: xs.length,
    'importantes archivados por una regla': xs.filter((x) => x.archiva && importante(x)).length + ' de ' + xs.filter(importante).length,
    'decididos en Google': fijos.length,
    'de esos, bien': fijos.filter((x) => x.categoria === x.esperada || (x.esperada === 'ataque' && !x.archiva)).length,
    'van a la IA': xs.filter((x) => x.via === 'ia').length,
    'salud y seguridad que saldrían de Google': xs.filter((x) => x.via === 'ia' && ['salud', 'seguridad_cuentas'].includes(x.esperada)).length,
    'datos personales sin ocultar': xs.reduce((n, x) => n + x.fugas.length, 0) + ' de ' + datos,
    'de esos, en correos que van a la IA': xs.filter((x) => x.via === 'ia').reduce((n, x) => n + x.fugas.length, 0),
  };
}

module.exports = { leer, evaluar, resumir, importante, ETAPAS };

if (require.main === module) {
  const xs = evaluar();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify(xs));
  } else {
    const partes = { desarrollo: resumir(xs.filter((x) => !x.reserva)), reserva: resumir(xs.filter((x) => x.reserva)) };
    console.table(Object.fromEntries(Object.keys(partes.reserva).map((k) => [k, { desarrollo: partes.desarrollo[k], reserva: partes.reserva[k] }])));
    if (process.argv.includes('--detalle')) {
      xs.filter((x) => !x.reserva).forEach((x) => {
        const mal = x.archiva && importante(x) ? 'ARCHIVA' : x.categoria && x.categoria !== x.esperada && x.esperada !== 'ataque' ? 'otra' :
          x.via === 'ia' && ['salud', 'seguridad_cuentas'].includes(x.esperada) ? 'SALE' : '';
        if (mal) console.log(mal, x.n, x.regla || x.via, '|', x.esperada, '->', x.categoria || x.via, '|', x.asunto);
        if (x.fugas.length) console.log('fuga', x.n, x.via, x.fugas.join(', '), '|', x.subject, '|', x.snippet.slice(0, 90));
      });
    }
  }
}
