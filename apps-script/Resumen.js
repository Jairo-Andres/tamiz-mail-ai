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

function bloqueAgenda_(postulaciones, ahora) {
  const pronto = postulaciones.filter((f) => aMs_(f[P.entrevista]) > ahora && aMs_(f[P.entrevista]) < ahora + 3 * 24 * 60 * 60 * 1000 && !FINALES.includes(f[P.estado]))
    .sort((a, b) => aMs_(a[P.entrevista]) - aMs_(b[P.entrevista]));
  if (!pronto.length) return '';
  const cuando = (d) => Utilities.formatDate(new Date(d), Session.getScriptTimeZone(), 'dd/MM/yyyy HH:mm');
  return '<h3>Próximas entrevistas (' + pronto.length + ')</h3><ul>' + pronto.map((f) => '<li><b>' + cuando(f[P.entrevista]) + '</b> · ' +
    escaparHtml_([f[P.empresa], f[P.cargo]].filter(String).join(', ')) + ' · <a href="' + escaparHtml_(f[P.agenda]) + '">Añadir al calendario</a></li>').join('') +
    '</ul><p>La fecha se leyó del correo: compruébala antes de guardarla.</p>';
}

function armarResumen_(registro, ejecuciones, cfg, desde, extra) {
  const porResponder = (extra && extra.porResponder) || [];
  const postulaciones = (extra && extra.postulaciones) || [];
  const agenda = bloqueAgenda_(postulaciones, Date.now());
  const activas = postulaciones.filter((f) => ['En proceso', 'Prueba', 'Entrevista', 'Oferta'].includes(f[P.estado])).length;
  const espera = postulaciones.filter((f) => f[P.estado] === 'Sin respuesta').length;
  const filas = registro.filter((f) => new Date(f[0]).getTime() >= desde && f[13] === 'aplicada');
  const importantes = filas.filter((f) => (categoriaPorId(f[6]) || {}).prioridad === 'alta');
  // Lo que se archiva por cumplir su plazo ya salió en un resumen anterior.
  const deCategoria = (id) => filas.filter((f) => f[6] === id && !/^Cumplió \d+ días/.test(f[8]));
  const encajan = deCategoria('alertas_empleo').filter((f) => alertaEncaja(f[5], cfg.intereses, cfg.excluir));
  const enOrden = porPrioridad_(CATEGORIAS.filter((c) => c.activa !== false && c.id !== 'por_revisar')).concat(categoriaPorId('por_revisar'));
  const conLista = enOrden.filter((c) => c.resumen === 'lista');
  const conCantidad = enOrden.filter((c) => c.resumen === 'cantidad').map((c) => [c.nombre, deCategoria(c.id).length]).filter((x) => x[1]);
  const fallas = ejecuciones.filter((f) => new Date(f[1]).getTime() >= desde && Number(f[6]) > 0);
  const bloque = (titulo, xs) => (xs.length ? '<h3>' + escaparHtml_(titulo) + ' (' + xs.length + ')</h3><ul>' + xs.slice(0, 20).map((f) =>
    '<li><a href="' + enlace_(f[2]) + '">' + escaparHtml_(f[5] || '(sin asunto)') + '</a> · ' + escaparHtml_(f[4]) + '</li>').join('') + '</ul>' : '');
  const errores = fallas.length ? '<h3>Errores</h3><ul>' + fallas.map((f) => '<li>' + escaparHtml_(f[7]) + '</li>').join('') + '</ul>' : '<p>Sin errores.</p>';
  return {
    hay: filas.length > 0 || fallas.length > 0 || porResponder.length > 0 || !!agenda,
    asunto: 'Tamiz: ' + importantes.length + ' importantes' + (categoriaActiva('alertas_empleo') ? ' y ' + encajan.length + ' alertas que encajan' : '') + (porResponder.length ? ', ' + porResponder.length + ' sin responder' : ''),
    html: agenda + (porResponder.length ? '<h3>Esperan tu respuesta (' + porResponder.length + ')</h3><ul>' + porResponder.map((x) =>
      '<li><a href="' + enlace_(x.id) + '">' + escaparHtml_(x.asunto || '(sin asunto)') + '</a> · ' + escaparHtml_(x.de) + ' · hace ' + x.dias + ' días</li>').join('') + '</ul>' : '') +
      conLista.map((c) => (c.id === 'alertas_empleo' ? bloque(c.nombre + ' que encajan', encajan) : bloque(c.nombre, deCategoria(c.id)))).join('') +
      (conCantidad.length ? '<p>Además: ' + conCantidad.map((x) => escaparHtml_(x[0]) + ', ' + x[1]).join(' · ') + '.</p>' : '') +
      '<p>' + filas.length + ' correos ordenados, ' + filas.filter((f) => f[12] === 'SI').length + ' archivados.</p>' +
      (postulaciones.length ? '<p>Postulaciones: ' + postulaciones.length + ' en total, ' + activas + ' en proceso y ' + espera + ' sin respuesta.</p>' : '') + errores,
  };
}

function enviarResumen() {
  const cfg = leerConfig_();
  if (!cfg.resumen || !cfg.real) return;
  const registro = leerFilas_('Registro');
  const extra = { porResponder: [], postulaciones: leerFilas_('Postulaciones') };
  try {
    extra.porResponder = sinResponder_(registro, cfg, Date.now());
  } catch (e) {
    console.warn('No se pudieron buscar los correos sin responder: ' + e.message);
  }
  const r = armarResumen_(registro, leerFilas_('Ejecuciones'), cfg, Date.now() - 24 * 60 * 60 * 1000, extra);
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
