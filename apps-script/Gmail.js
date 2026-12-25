/** Lectura y acciones sobre Gmail. No hay ninguna llamada que borre correos (RNF01). */

const PREFIJO = 'Tamiz/';

function leerHilo_(hilo, cfg) {
  const yo = String(Session.getEffectiveUser().getEmail()).toLowerCase();
  const mensajes = hilo.getMessages().filter((m) => !m.isDraft());
  const recibidos = mensajes.filter((m) => direccionDe(m.getFrom()) !== yo);
  if (!recibidos.length) return null; // Hilos que solo tienen mensajes propios.
  const ultimo = recibidos[recibidos.length - 1];
  let texto = String(ultimo.getPlainBody() || '').slice(0, 5000);
  if (cfg && cfg.pdf) texto += '\n' + textoDePdf_(ultimo);
  return {
    id: hilo.getId(),
    fecha: hilo.getLastMessageDate().getTime(),
    de: ultimo.getFrom(),
    dominio: dominioDe(ultimo.getFrom()),
    asunto: hilo.getFirstMessageSubject() || '',
    texto: texto,
    // Lo sensible puede estar en un mensaje anterior de la conversación.
    todo: recibidos.slice(-5).map((m) => m.getSubject() + '\n' + String(m.getPlainBody() || '').slice(0, 5000)).join('\n') + '\n' + texto,
    respondido: recibidos.length < mensajes.length,
    estrella: hilo.hasStarredMessages(),
  };
}

function etiqueta_(nombre, cache) {
  const n = PREFIJO + nombre;
  if (!cache[n]) cache[n] = GmailApp.getUserLabelByName(n) || GmailApp.createLabel(n);
  return cache[n];
}

/** Calcula qué cambiaría, sin tocar nada. */
function planear_(hilo, correo, decision, cfg) {
  const objetivo = PREFIJO + categoriaPorId(decision.category).nombre;
  const actuales = hilo.getLabels().map((l) => l.getName());
  return {
    poner: actuales.includes(objetivo) ? '' : objetivo,
    quitar: actuales.filter((n) => n.startsWith(PREFIJO) && n !== objetivo && categorizaTamiz_(n)),
    archivar: hilo.isInInbox() && debeArchivar(decision.category, correo, cfg.protegidos) && (!categoriaPorId(decision.category).dias || !!decision.vencido),
  };
}

function categorizaTamiz_(nombreEtiqueta) {
  const n = nombreEtiqueta.slice(PREFIJO.length);
  return CATEGORIAS.some((c) => c.nombre === n) || !!etiquetasUsadas_()[n];
}

function aplicar_(hilo, plan, cache) {
  if (plan.poner) hilo.addLabel(etiqueta_(plan.poner.slice(PREFIJO.length), cache));
  plan.quitar.forEach((n) => hilo.removeLabel(etiqueta_(n.slice(PREFIJO.length), cache)));
  if (plan.archivar) hilo.moveToArchive();
}

/** Deshace una ejecución completa. Repetirlo no cambia nada más. */
function deshacerEjecucion_(run) {
  return deshacerFilas_((f) => f[1] === run, Infinity);
}

/** Va de lo último a lo primero. Al llegar al límite de tiempo dice cuántas quedan. */
function deshacerFilas_(quiere, limite) {
  const filas = leerFilas_('Registro');
  const estado = leerEstado_();
  const cache = {};
  const hechos = [];
  const errores = [];
  let quedan = 0;
  for (let i = filas.length - 1; i >= 0; i--) {
    const f = filas[i];
    if (!quiere(f) || (f[13] !== 'aplicada' && f[13] !== 'planeada')) continue;
    if (Date.now() > limite) { quedan++; continue; }
    try {
      const hilo = GmailApp.getThreadById(f[2]);
      if (hilo) {
        if (f[10]) hilo.removeLabel(etiqueta_(nombreActual_(String(f[10]).slice(PREFIJO.length)), cache));
        lista_(f[11]).forEach((n) => hilo.addLabel(etiqueta_(nombreActual_(n.slice(PREFIJO.length)), cache)));
        if (f[12] === 'SI') hilo.moveToInbox();
      }
      hoja_('Registro').getRange(i + 2, 14, 1, 1).setValues([['deshecha']]);
      const e = estado[f[2]];
      // Queda marcado para que la siguiente ejecución no repita lo deshecho.
      if (e) guardarEstado_(estado, [Object.assign({}, e, { id: f[2], situacion: 'deshecho', reintentar: '' })]);
      hechos.push({ run_id: f[1], thread_hash: f[3], archived: f[12] === 'SI' });
    } catch (err) {
      errores.push(String(err && err.message || err));
    }
  }
  return { hechos: hechos, errores: errores, quedan: quedan };
}
