/**
 * Reglas de clasificación. Funciones puras: no llaman a Gmail ni a la red.
 *
 * Un correo es {de, dominio, asunto, texto}. El orden importa: primero lo
 * sensible, que nunca sale de Google, y después las reglas conocidas.
 */

function normalizar(texto) {
  return String(texto || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function direccionDe(remitente) {
  const m = String(remitente || '').match(/<([^<>\s]+@[^<>\s]+)>\s*$/) ||
    String(remitente || '').match(/([^<>\s"]+@[^<>\s"]+)\s*$/);
  return m ? m[1].toLowerCase() : '';
}

function dominioDe(remitente) {
  const direccion = direccionDe(remitente);
  return direccion.slice(direccion.lastIndexOf('@') + 1);
}

/** linkedin.com cubre mail.linkedin.com, pero no falso-linkedin.com. */
function coincideDominio(dominio, base) {
  return !!base && (dominio === base || dominio.endsWith('.' + base));
}

const PORTALES_EMPLEO = [
  'linkedin.com', 'computrabajo.com', 'magneto365.com', 'elempleo.com', 'indeed.com', 'siigo.com',
];

const SENSIBLES = [
  {
    categoria: 'salud',
    motivo: 'Trata de salud',
    dominios: ['epssura.com', 'epssura.com.co', 'nuevaeps.com.co', 'saludtotal.com.co', 'famisanar.com.co',
      'colsanitas.com', 'epssanitas.com', 'compensarsalud.com', 'coosalud.com'],
    remitente: /\b(eps|laboratorio clinico|hospital|clinica|psicolog\w+|odontolog\w+|optica|drogueria|farmacia|vacunacion)\b/,
    texto: /\bcitas? (medica|de (medicina|odontologia|control|especialista))|historia clinica|resultados? de (tu |tus |la |los )?(laboratorio|examen|examenes|biopsia)|autorizacion de servicios|(formula|orden|incapacidad) medica|diagnostico medico|\btu (terapia|sesion de terapia)\b|en terapia\b|(certificado|carne|esquema) de vacuna\w*|\btus? (medicamentos?|vacunas?)\b|examen visual/,
  },
  {
    categoria: 'seguridad_cuentas',
    motivo: 'Código o aviso de seguridad de una cuenta',
    dominios: ['accounts.google.com', 'anthropic.com'],
    remitente: /<?noreply-accounts@google\.com>?$/,
    texto: /codigo (unico )?(de|para) (\w+ ){0,2}(verificacion|seguridad|acceso|confirmacion|autenticacion|iniciar sesion)|\btu codigo( \w+){0,3}:? ?\d{4,8}\b|(verification|security|login|access|sign-in|one-time) (code|passcode|password)|\botp\b|(restablec|recuper|cambi)\w* (tu|la|su) contrasena|(reset|change) your password|nuevo inicio de sesion|inicio de sesion nuevo|new (sign-in|login)|enlace para iniciar sesion|alerta de seguridad|security alert|\btu pin\b|\bpin (de|para) \w+|codigo para (verificar|confirmar|validar|entrar|ingresar)|new sign.?in|signed? in to your|inici\w+ sesion en (un|una|tu)|reset (the|your) password|(cambiaste|cambio de|actualizaste) (tu |la )?contrasena|verify your (device|identity|email)|(ssh key|access token) (was|has been)|actividad (sospechosa|inusual)/,
  },
  {
    categoria: 'pagos_compras',
    motivo: 'Movimiento o extracto bancario',
    dominios: ['bancolombia.com.co', 'notificacionesbancolombia.com', 'davivienda.com', 'nequi.com.co', 'nu.com.co',
      'bbva.com.co', 'bancodebogota.com.co', 'daviplata.com'],
    remitente: /^("|')?(alertas )?banco /,
    texto: /extracto (bancario|de (tu|su) (cuenta|tarjeta))|(cuenta de ahorros|cuenta corriente|tarjeta de credito|tarjeta debito) (terminada|\*|numero|no\.)|(transferencia|retiro|compra) (desde|por|con) tu (cuenta|tarjeta)|clave dinamica|saldo disponible/,
  },
  {
    categoria: 'por_revisar',
    motivo: 'Trae datos de un documento de identidad',
    dominios: [],
    texto: /(cedula|documento de identidad|pasaporte|tarjeta de identidad)[^.\n]{0,40}\d[\d. -]{5,}|(foto|copia|fotocopia|escaneo) de (tu|la|su) (cedula|pasaporte|documento)/,
  },
];

/** Devuelve {category, reason, source:'sensible'} o null. */
function detectarSensible(correo) {
  const texto = normalizar(correo.asunto + ' \n ' + correo.texto);
  const remitente = normalizar(correo.de);
  const dominio = correo.dominio || dominioDe(correo.de);
  for (const s of SENSIBLES) {
    if (s.dominios.some((d) => coincideDominio(dominio, d)) ||
        (s.remitente && s.remitente.test(remitente)) || s.texto.test(texto)) {
      // Lo sensible no sale de Google aunque su categoría esté desactivada.
      return { category: categoriaActiva(s.categoria) ? s.categoria : 'por_revisar', reason: s.motivo, source: 'sensible' };
    }
  }
  return null;
}

// Direcciones que solo envían listas de vacantes, diga lo que diga el asunto.
const SOLO_ALERTAS = [
  'jobalerts-noreply@linkedin.com', 'donotreply@jobalert.indeed.com', 'empleos_co@computrabajo.com',
  'destacados@computrabajo.com', 'alertas@computrabajo.com', 'recomendaciones@computrabajo.com',
];

// Remitentes con los que LinkedIn entrega mensajes escritos por una persona.
const MENSAJES_PERSONALES = [
  'inmail-hit-reply@linkedin.com', 'hit-reply@linkedin.com', 'messages-noreply@linkedin.com', 'messaging-digest-noreply@linkedin.com',
];

/**
 * Frases dirigidas a quien se postuló: cita, prueba, avance, rechazo u oferta.
 * Una palabra suelta como “entrevista” no cuenta: también sale en cursos y vacantes.
 */
const SENAL_FUERTE = new RegExp([
  'invit\\w+ a (una |la |tu )?(entrevista|(resolver|presentar|participar en))', '(te|lo|la) (citamos|esperamos|invitamos) (a|en|para) (una |la )?entrevista',
  'citacion a entrevista', '(agendar|programar|coordinar|confirmar|reprogramar) (una |la |tu )?entrevista', '(quiere|quieren|queremos|quisiera|quisieramos) entrevistar\\w*',
  '(programo|agendo|programamos|agendamos) (tu|una) entrevista', '(segunda|proxima|siguiente) entrevista', 'tu entrevista (virtual|presencial|sera|es|quedo|con)',
  '(schedule|invite you to|invitation to) (an? |your )?(\\w+ )?interview', 'interview (availability|invitation|confirmation)',
  'soy (el |la )?reclutador\\w*', 'un reclutador', '(fuiste|fue|has sido) preseleccionad\\w', 'te preselecciona(mos|ron)', 'preselecciono (tu|su)', 'preseleccionamos tu',
  '(siguiente|proxima) (fase|etapa)', 'siguiente paso (es|del|sera)', 'avanzar contigo', '(quiere|queremos|quieren) (contactarte|conocerte|hablar contigo|contarte|que te unas)',
  'participar en (un|el|nuestro) proceso', 'prueba (tecnica|psicotecnica|practica|de programacion)( \\w+){0,3} (pendiente|vence|asignad\\w)', 'te asigno una prueba', 'pruebas? por presentar',
  'caso practico', '(coding|technical) (assessment|challenge|test)', 'invited (you )?to (take|attend|complete)', '(take|complete) (a|this|the|your) (\\w+ )?(test|assessment)',
  'que disponibilidad tienes', '(cuentanos|confirmanos|share|confirma) (tu|your) (disponibilidad|availability)', 'cuando podemos (llamarte|hablar)', 'podemos (hablar|conversar)', '(te )?interesa (hablar|conversar)',
  'sigues (interesad\\w|buscando)', 'aspiracion salarial', 'referencias laborales', 'validacion de referencias', 'respondio a tu (solicitud|postulacion)', 'comento tu solicitud',
  '(carta|propuesta) (de )?(oferta|economica)', 'ofrecerte (el|un) (cargo|puesto|empleo)', 'offer letter', 'pleased to offer', 'offer you the',
  'no (continuar|seguir|avanzar)\\w*( adelante)? (con|en) (tu|su|el|la)', 'no (ha|has|fue|fuiste|ha sido|has sido)( sido)? seleccionad\\w', 'otros? candidatos?', 'other candidates', 'not (be )?moving forward', 'move forward with other',
  '(lamentablemente|desafortunadamente|unfortunately).{0,120}(proceso|candidat|postulaci|solicitud|application|vacante)', 'cubierto la vacante', 'finalizado el proceso',
].join('|'));

const PUBLICIDAD = /descuento|\boferta\b|\d ?% ?(de |off)|suscripcion|suscribete|\bcompra\b|date de baja|cupon/;

// El asunto real lleva el nombre de la empresa en medio.
const ENCUESTA_COMPUTRABAJO = /la empresa (.{1,100} )?se comunico contigo/;

const REGLAS = [
  // LinkedIn usa los mismos remitentes para todo: decide el asunto.
  { id: 'linkedin-solicitud', dominios: ['linkedin.com'], asunto: /tu solicitud (se envio|fue enviada|para)|se ha enviado tu solicitud|your application was sent/, categoria: 'postulaciones_enviadas', motivo: 'Confirmación de solicitud en LinkedIn' },
  { id: 'linkedin-alerta', dominios: ['linkedin.com'], asunto: /(nuevos?|new) (empleos?|jobs?)|alerta de empleo|job alert|esta(n)? contratando|is hiring/, categoria: 'alertas_empleo', motivo: 'Alerta de empleo de LinkedIn' },
  { id: 'linkedin-red', dominios: ['linkedin.com'], asunto: /reacciono|comento|te menciono|invitacion(es)?|quiere conectar|vieron tu perfil|visitas a tu perfil|publico|felicita|reacted|commented/, categoria: 'promociones_redes', motivo: 'Actividad social de LinkedIn' },
  // Encuesta automática: no es un proceso activo.
  { id: 'computrabajo-encuesta', dominios: ['computrabajo.com'], asunto: ENCUESTA_COMPUTRABAJO, categoria: 'postulaciones_enviadas', motivo: 'Encuesta automática de Computrabajo' },
  { id: 'portal-postulacion', dominios: PORTALES_EMPLEO, asunto: /te postulaste|(recibimos|enviamos) tu postulacion|tu postulacion (fue|se|quedo)|postulacion (enviada|exitosa|recibida)/, categoria: 'postulaciones_enviadas', motivo: 'Confirmación de postulación en un portal' },
  { id: 'portal-alerta', dominios: PORTALES_EMPLEO, asunto: /(ofertas?|vacantes?|empleos?) (de empleo|nuev|para ti|que coinciden|recomendad)|nuevas? (ofertas?|vacantes?)/, categoria: 'alertas_empleo', motivo: 'Alerta de vacantes de un portal' },
  { id: 'alerta-remitente', remitentes: SOLO_ALERTAS, categoria: 'alertas_empleo', motivo: 'Remitente que solo envía vacantes' },
  // Un premio sin cobrar vence: se queda a la vista.
  { id: 'baloto', dominios: ['baloto.com'], asunto: /por cobrar|\btiquetes?\b/, categoria: 'pagos_compras', motivo: 'Tiquete o premio de Baloto' },
  { id: 'pagos', excepto: PORTALES_EMPLEO, asunto: /\bfacturas?\b|recibo (de|del) |comprobante de (pago|compra)|pago (recibido|exitoso|aprobado)|\btu pedido\b|orden de compra/, categoria: 'pagos_compras', motivo: 'Factura, recibo o pedido' },
  { id: 'redes', dominios: ['instagram.com', 'facebookmail.com', 'tiktok.com', 'pinterest.com', 'x.com'], categoria: 'promociones_redes', motivo: 'Aviso de una red social' },
  { id: 'platzi', dominios: ['platzi.com'], categoria: 'promociones_redes', motivo: 'Publicidad de Platzi' },
  { id: 'universidad', dominios: ['edu.co', 'edu', 'icetex.gov.co'], categoria: 'estudio_becas', motivo: 'Correo de una institución educativa' },
  { id: 'becas', excepto: PORTALES_EMPLEO, asunto: /\bbecas?\b/, sinPublicidad: true, categoria: 'estudio_becas', motivo: 'Convocatoria de becas' },
  { id: 'proceso', excepto: PORTALES_EMPLEO, asunto: /\bentrevista\b|prueba tecnica|technical interview/, sinPublicidad: true, categoria: 'proceso_activo', motivo: 'Entrevista o prueba técnica' },
];

/**
 * extras: reglas de la hoja o aprobadas en el panel,
 * {id, domain, subject_contains, category}. Van antes que las incluidas.
 */
function clasificarPorReglas(correo, extras) {
  const asunto = normalizar(correo.asunto);
  const texto = asunto + ' ' + normalizar(correo.texto);
  const dominio = correo.dominio || dominioDe(correo.de);
  // Ninguna regla, ni las propias, archiva un proceso: lo mira la IA o se queda en la bandeja.
  const pideAtencion = haySenalFuerte(correo);
  for (const r of extras || []) {
    if (!r.domain && !r.subject_contains) continue;
    if (r.domain && !coincideDominio(dominio, normalizar(r.domain))) continue;
    if (r.subject_contains && !asunto.includes(normalizar(r.subject_contains))) continue;
    const c = categoriaActiva(r.category);
    if (!c) continue;
    if (c.archivar && pideAtencion) return null;
    return { category: r.category, reason: 'Regla propia', source: 'regla', rule: String(r.id || '') };
  }
  for (const r of REGLAS) {
    const c = categoriaActiva(r.categoria);
    if (!c) continue; // Esta cuenta no usa esa categoría: decide la IA con las que sí tiene.
    if (r.dominios && !r.dominios.some((d) => coincideDominio(dominio, d))) continue;
    if (r.remitentes && !r.remitentes.includes(direccionDe(correo.de))) continue;
    if (r.excepto && r.excepto.some((d) => coincideDominio(dominio, d))) continue;
    if (r.asunto && !r.asunto.test(asunto)) continue;
    if (r.sinPublicidad && PUBLICIDAD.test(texto)) continue;
    if (c.archivar && pideAtencion) return null;
    return { category: r.categoria, reason: r.motivo, source: 'regla', rule: r.id };
  }
  return null;
}

/** Alguien le escribe a la persona sobre un proceso, no a una lista. */
function haySenalFuerte(correo) {
  const direccion = direccionDe(correo.de);
  if (SOLO_ALERTAS.includes(direccion)) return false;
  if (MENSAJES_PERSONALES.includes(direccion)) return true;
  return SENAL_FUERTE.test(normalizar(correo.asunto + ' ' + String(correo.texto || '').slice(0, 3000)));
}

/** Indicio de proceso activo: si el LLM quiere archivarlo, va a revisión. */
function hayIndicioDeProceso(correo) {
  if (haySenalFuerte(correo)) return true;
  const dominio = correo.dominio || dominioDe(correo.de);
  const texto = normalizar(correo.asunto + ' ' + correo.texto);
  if (PUBLICIDAD.test(texto)) return false;
  return /\bentrevista\b|prueba tecnica|tu candidatura|que disponibilidad tienes|soy reclutador|avanzar contigo|siguiente fase/.test(texto) &&
    !(coincideDominio(dominio, 'computrabajo.com') && ENCUESTA_COMPUTRABAJO.test(texto));
}

/** Direcciones completas o dominios que nunca se archivan. */
function estaProtegido(remitente, lista) {
  const direccion = direccionDe(remitente);
  const dominio = dominioDe(remitente);
  return (lista || []).some((x) => {
    const p = String(x || '').trim().toLowerCase().replace(/^@/, '');
    return p && (p.includes('@') ? p === direccion : coincideDominio(dominio, p));
  });
}

function categoriaPorId(id) {
  return CATEGORIAS.find((c) => c.id === id) || null;
}

function categoriaActiva(id) {
  const c = categoriaPorId(id);
  return c && c.activa !== false ? c : null;
}

/** Decide si se archiva. Ante cualquier duda, el correo se queda (RNF05). */
function debeArchivar(categoria, correo, listaProtegidos) {
  const c = categoriaActiva(categoria);
  return !!c && c.archivar === true && !correo.respondido && !correo.estrella &&
    !estaProtegido(correo.de, listaProtegidos);
}
