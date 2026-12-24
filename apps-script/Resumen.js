/** Resumen diario, enviado solo al propio dueño de la cuenta. */

/** Descarta practicantes y, si hay intereses, exige que aparezca alguno. */
function alertaEncaja(asunto, intereses, excluir) {
  const t = normalizar(asunto);
  if ((excluir || []).some((x) => t.includes(normalizar(x)))) return false;
  return !(intereses || []).length || intereses.some((x) => t.includes(normalizar(x)));
}

function escaparHtml_(t) {
  return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function armarResumen_(registro, ejecuciones, cfg, desde) {
  const filas = registro.filter((f) => new Date(f[0]).getTime() >= desde && f[13] === 'aplicada');
  const importantes = filas.filter((f) => f[9] === 'alta');
  const alertas = filas.filter((f) => f[6] === 'alertas_empleo');
  const encajan = alertas.filter((f) => alertaEncaja(f[5], cfg.intereses, cfg.excluir));
  const revisar = filas.filter((f) => f[6] === 'por_revisar');
  const fallas = ejecuciones.filter((f) => new Date(f[1]).getTime() >= desde && Number(f[6]) > 0);
  const bloque = (titulo, xs) => (xs.length ? '<h3>' + titulo + ' (' + xs.length + ')</h3><ul>' + xs.slice(0, 20).map((f) =>
    '<li><a href="' + enlace_(f[2]) + '">' + escaparHtml_(f[5] || '(sin asunto)') + '</a> · ' + escaparHtml_(f[4]) + '</li>').join('') + '</ul>' : '');
  const errores = fallas.length ? '<h3>Errores</h3><ul>' + fallas.map((f) => '<li>' + escaparHtml_(f[7]) + '</li>').join('') + '</ul>' : '<p>Sin errores.</p>';
  return {
    hay: filas.length > 0 || fallas.length > 0,
    asunto: 'Tamiz: ' + importantes.length + ' importantes y ' + encajan.length + ' alertas que encajan',
    html: bloque('Importantes', importantes) + bloque('Alertas de empleo que encajan', encajan) + bloque('Por revisar', revisar) +
      '<p>' + filas.length + ' correos ordenados, ' + filas.filter((f) => f[12] === 'SI').length + ' archivados.</p>' + errores,
  };
}

function enviarResumen() {
  const cfg = leerConfig_();
  if (!cfg.resumen || !cfg.real) return;
  const r = armarResumen_(leerFilas_('Registro'), leerFilas_('Ejecuciones'), cfg, Date.now() - 24 * 60 * 60 * 1000);
  if (r.hay) MailApp.sendEmail({ to: Session.getEffectiveUser().getEmail(), subject: r.asunto, htmlBody: r.html });
}

const FALLOS_PARA_AVISAR = 3;

/** Un solo aviso por racha: vuelve a avisar solo si antes hubo una ejecución sin errores. */
function vigilarFallos_(ctx) {
  if (!ctx.cfg.real) return;
  const props = PropertiesService.getScriptProperties();
  if (!ctx.errores.length) {
    props.deleteProperty('FALLOS_SEGUIDOS');
    return;
  }
  const n = (Number(props.getProperty('FALLOS_SEGUIDOS')) || 0) + 1;
  try {
    if (n === FALLOS_PARA_AVISAR) {
      MailApp.sendEmail({
        to: Session.getEffectiveUser().getEmail(),
        subject: 'Tamiz: ' + n + ' ejecuciones seguidas con errores',
        htmlBody: '<p>Los correos que no se pudieron ordenar siguen en tu bandeja. Últimos errores:</p><ul>' +
          ctx.errores.slice(0, 5).map((e) => '<li>' + escaparHtml_(e) + '</li>').join('') +
          '</ul><p>El detalle está en la pestaña Ejecuciones de tu hoja. No habrá otro aviso hasta que una ejecución termine bien.</p>',
      });
    }
    props.setProperty('FALLOS_SEGUIDOS', String(n));
  } catch (e) {
    console.warn('No se pudo enviar el aviso: ' + e.message); // Se intenta de nuevo en la siguiente ejecución.
  }
}
