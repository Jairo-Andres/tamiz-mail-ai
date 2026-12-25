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

/** Une alternativas en una expresión, para poder leerlas una por línea. */
function alguna_(partes) {
  return new RegExp(partes.join('|'));
}

// El correo trata de un empleo: una clínica o una EPS también contratan.
const TEMA_EMPLEO = /\bvacantes?\b|hoja de vida|proceso de seleccion|reclutador|(tu|su) (postulacion|candidatura)|\bte postulaste|prueba tecnica|(el|al) cargo (de|como)|entrevista (de trabajo|laboral|tecnica|con|para|virtual|presencial)|estamos contratando|examen(es)? (medicos? )?(de ingreso|ocupacional(es)?|preocupacional(es)?)|(your|job) application|we are hiring|job (offer|opening)/;
// Contenido para muchas personas: cursos, artículos, series y promociones.
const TEMA_GENERAL = /\b((?<!en )cursos?|diplomado|webinar|seminario|boletin|newsletter|articulos?|podcast|episodios?|temporada|capitulos?|inscribete|inscripciones|blog|consejos|tips|conferencia|charla|taller|clases? \d|aprende\w*|ruta de|desde cero|cupon|descuentos?|course|episode|article|discount)\b|\d ?% (de |off)/;

// Vocabulario médico que casi nunca aparece en otro tema.
const SALUD_CLARA = alguna_([
  'epicrisis', 'ambulancia', 'quimio\\w*', 'cancer', 'tumor(es)?', 'vomit\\w+', 'diarrea', 'desmay\\w+', 'mareos?', 'fractur\\w+', 'esguince', 'covid', 'gripa', 'gripe', 'influenza', 'dengue', 'neumonia', 'asma', 'alergi\\w+', '\\bvih\\b', 'aborto', 'anticoncep\\w+', 'insulina', 'colicos?', 'menopausia',
  'discapacidad', 'autis\\w+', '\\btdah\\b', 'alzheimer', 'demencia', 'epilep\\w+', 'suicid\\w+', 'ataques? de panico', 'psicolog[oa]', 'psicoterap\\w+', 'rehabilitacion', 'alcoholicos', 'odontolog\\w+', 'optometr\\w+', 'audiolog\\w+', 'unidad de cuidados', '\\buci\\b', 'transplante', 'trasplante', 'puntos de sutura', 'sala de espera',
  '(poliza|seguro|plan) (\\w+ )?(de salud|medic\\w+|dental)', 'salud mental', 'historia medica', 'medico (de cabecera|tratante|general)', 'health (insurance|plan|claim)', 'mental health', 'ambulance', 'chemo\\w*', 'tumou?r', 'asthma', 'allerg(y|ies|ic)', 'concussion', 'sprain\\w*', 'emergency room', 'rehab', 'miscarriage', 'diabetes', 'insulin', 'the flu', 'vomiting', 'therapist', 'physician', 'hospitali[sz]ed', 'diagnostics', 'hearing aids?', 'sick leave', 'incapacidad(es)? (medica|laboral|por|de \\d)', '(tu|la|mi|su) incapacidad\\b', 'ecografia', 'radiografia', 'resonancia (magnetica|de)', 'tomografia', 'mamografia', 'colonoscopia', 'endoscopia',
  'electrocardiograma', 'citologia', 'biopsia', 'hemograma', 'cuadro hematico', 'glicemia', 'trigliceridos', 'colesterol', 'tiroides', '(pre)?diabet\\w+', 'hipertension', 'migrana', 'antibiotico', 'nebuliza\\w+',
  'quimioterapia', 'radioterapia', 'fisioterapia', 'terapia (fisica|respiratoria|ocupacional|de lenguaje|psicologica)', 'prenatal', 'postoperatori\\w+', 'preoperatori\\w+', 'preanestesi\\w+', 'embarazo', 'embarazada',
  'endocrin\\w+', 'cardiolog\\w+', 'dermatolog\\w+', 'ginecolog\\w+', 'pediatr\\w+', 'neurolog\\w+', 'psiquiatr\\w+', 'ortopedi\\w+', 'urolog\\w+', 'oftalmolog\\w+', 'oncolog\\w+', 'gastroenterolog\\w+', 'otorrino\\w*', 'reumatolog\\w+', 'nutricionista',
  'ortodon\\w+', 'endodon\\w+', 'blanqueamiento dental', 'limpieza dental', 'muelas? del juicio', 'cita (medica|odontologica|psicologica|con (el |la |tu )?(dra?\\.?|doctora?|medic[oa]|especialista|psicolog[oa]|odontolog[oa]))\\b',
  '(me|lo|la|te) (van a operar|operan|operaron)', 'hospitalizad[oa]', 'cirugia', 'medicina prepagada', 'cuota moderadora', '(formula|orden) (medica|del? medicamento)', 'medicamentos? (formulad|recetad|pendiente|control)\\w*', 'en ayunas', 'dosis de refuerzo',
  '\\b(tu|la|segunda|proxima) (vacuna|dosis)\\b', 'toma de muestras?', '(remision|remitid[oa]) (a|al|con) (el |la )?(especialista|medic)',
  "doctor'?s (appointment|visit|note)", 'medical (appointment|record|result|leave|certificate|report)', '(lab|blood|biopsy) (test |work )?results?', 'blood (test|work|pressure|sugar)', 'prescription', 'dentist', 'dental (appointment|cleaning|exam)', 'therapy session',
  '(teeth|your) whitening', '(your|flu|booster) (shot|vaccine)', 'vaccination', 'surgery', 'pregnan\\w+', 'ultrasound', '\\bx-?rays?\\b', '\\bmri\\b', 'migraine', '(was|been|got) diagnosed', 'physical therapy', 'appointment with (your )?dr',
]);
// Palabras de salud que solas pueden significar otra cosa: hacen falta dos distintas.
const SALUD_BASE = /\b(medic[oa]s?|doctora?|pacientes?|clinicas?|hospital\w*|enfermer[oa]s?|enferm(o|a|edad|edades)|sintomas?|fiebre|urgencias|ansiedad|depresion|terapias?|terapeuta|tratamiento|medicamentos?|pastillas|eps|ips|salud|consultorio|dolor|jarabe|vacuna\w*|embaraz\w*|parto|sangre|doctor|patients?|clinic|symptoms?|fever|treatment|therap\w+|anxiety|depression|pain)\b/g;
const SALUD_APOYO = /\b(citas?|consultas?|sesion(es)?|examen(es)?|resultados?|formula\w*|orden(es)?|especialista|autorizacion|autorizad[oa]|procedimiento|control|laboratorio|copago|afiliacion|afiliad[oa]|recaida|recuperacion|dosis|\d+ ?mg|appointment|results?|dose|checkup|days off)\b/g;

// Avisos sobre el acceso a una cuenta.
const SEGURIDAD_CLARA = alguna_([
  '\\b(\\d{4,8}|\\d{3}[ -]\\d{3}) (es|is) (tu|su|your|el|the) (\\w+ ){0,3}(codigo|numero|clave|pin|code|passcode)', '(tu|su) clave .{0,50}(caduc|venc|expir|cambi|bloque|actualiz)\\w*', '(caduc|venc|expir)\\w* (\\w+ ){0,3}(tu|su) (clave|contrasena|acceso)', 'login (phrase|link|code)', 'temporary (login|access|code)', '(ssh|api|access|deploy|gpg|security) key', 'token de acceso', 'access token',
  '(reposicion|cambio|duplicado|activacion) de (la )?(sim|esim|tarjeta sim)', 'sim swap', 'usuario y (contrasena|clave)', 'cuenta (sera|fue|ha sido|quedo|esta) (\\w+ )?(eliminad|cerrad|bloquead|suspendid|limitad|desactivad|inhabilitad)\\w*', '(aprobo|aprobaron|aprobamos|autorizo) tu (acceso|ingreso)', 'verificacion de (tu |su )?identidad', 'identity verification', 'validar? (tu|su) (identidad|usuario|cuenta)', 'verificacion facial', 'reconocimiento facial', '(olvidaste|recupera|recuperar|desbloquea\\w*) (tu |su |la )?(clave|usuario|cuenta|acceso)', '(recover|unlock|regain|restore) (access|your account)', 'locked out',
  'codigo (unico )?(de|para) (\\w+ ){0,2}(verificacion|seguridad|acceso|confirmacion|autenticacion|activacion|recuperacion|ingreso|iniciar sesion|verificar|confirmar|validar|entrar|ingresar|acceder)', 'codigos? de (un solo|unico) uso', 'codigo .{0,40}(un solo uso|una sola vez)',
  '\\btu codigo( \\w+){0,3}:? ?\\d{4,8}\\b', '(verification|security|login|access|sign-in|one-time|authentication|confirmation|guard|single-use|recovery|backup) (codes?|passcode|password|pin)\\b', '\\botp\\b', '\\btu pin\\b', '\\bpin (de|para) (?!reserva)\\w+',
  '(restablec|recuper|cambi|modific|actualiz|cre|olvid)\\w* (tu |la |su |una |de )?(nueva )?contrasena', 'contrasena (\\w+ ){0,4}(cambi|venc|expir|caduc|restablec|modific|actualiz|temporal)\\w*', '(reset|change|update|create|forgot) (your|the|a new|my) password', 'password (\\w+ ){0,3}(changed|reset|updated|expire\\w*)', 'temporary password',
  '(nuevo|nuevos|otro) (inicios?|intentos?) de (sesion|acceso|ingreso)', 'inicio de sesion (nuevo|desde|en|inusual|sospechoso|detectado|bloqueado)', 'intentos? (fallidos? )?de (inicio|inici\\w+|acceso|ingreso|entrar)', 'inici\\w+ sesion (en|desde) (un|una|tu|otro|el)', '(uso|usado) para iniciar sesion',
  '(new|unusual|suspicious|recent|unrecognized|failed|blocked) (sign[ -]?in|log[ -]?in|access)', '(sign[ -]?in|log[ -]?in|access|signed in|logged in) (attempt|(from|on|to your account from) (a |an )?(new|unknown|unfamiliar|different))', 'signed? in to your', '(tried|trying|attempted) to (log|sign|access)', 'new (device|browser) (was |has been |just )?(added|signed|logged|linked|registered)',
  'dispositivo (nuevo|desconocido)', 'nuevo dispositivo', 'enlace (magico|para (iniciar sesion|entrar|ingresar|acceder)|de (acceso|ingreso|inicio))', 'magic link', 'alerta de seguridad', 'security (alert|notice)', 'actividad (sospechosa|inusual)', '(suspicious|unusual) activity',
  '(cuenta|usuario|acceso|perfil) (\\w+ ){0,5}(bloquead|suspendid|inhabilitad|deshabilitad|desactivad|restringid)\\w*', '(bloqueamos|suspendimos|inhabilitamos|restringimos) (\\w+ ){0,3}(cuenta|usuario|acceso)', '(account|access) (\\w+ ){0,4}(locked|suspended|disabled|restricted)',
  'verify your (device|identity|email|account|phone)', '(ssh|api|access|secret|deploy) (key|token)s? (\\w+ ){0,4}(was|has been|created|added|expire\\w*|generated|exposed|revoked)', '(clave|llave|token) (de |del )?(api|acceso|ssh) (\\w+ ){0,5}(cre|gener|venc|expir|agreg|anad|revoc|expuest)\\w*', '(nueva|new) (clave|llave|api|ssh) (key|token|de api|de acceso|de seguridad|api|ssh)',
  '(correo|telefono|numero|codigos?|metodo) (\\w+ )?de recuperacion', 'recovery (email|phone|number|method)', '(two|2)[ -](factor|step) (\\w+ ){0,3}(turned|enabled|disabled|activated|is|was|has|removed)', '(activaste|desactivaste|activamos|activo|desactivo|configura|activa) (la |tu |el )?(verificacion|autenticacion|doble factor|segundo factor|segundo paso)', '(verificacion en dos pasos|doble factor|dos factores) (\\w+ ){0,3}(activ|desactiv|qued|elimin)\\w*',
]);
// Frases menos directas sobre lo mismo.
const SEGURIDAD_PROBABLE = alguna_([
  '(confirma|verifica|valida|activa) (\\w+ ){0,3}(correo|email|e-mail|cuenta|usuario|identidad|dispositivo)\\b', '(confirm|verify|activate|validate) (\\w+ ){0,3}(e-?mail|account|identity|device|address)', '(verificacion|autenticacion) (en|de) (dos|doble|2) (pasos|factor|factores)', '(two|2|multi)[ -](factor|step)', '\\b(2fa|mfa)\\b', 'authenticator app', '\\bpasskeys?\\b', 'llave de (acceso|seguridad)',
  '(agreg|anad|cambi|actualiz|elimin|modific|registr|vincul)\\w* (\\w+ ){0,4}(correo|telefono|celular|dispositivo|contrasena) (\\w+ ){0,4}(cuenta|perfil)', '(si|if) (no|you|this|it) (\\w+ ){0,2}(fuiste tu|reconoces (este|esta|el|la) (cambio|actividad|acceso|inicio|dispositivo|solicitud)|solicitaste (este|el|un) (codigo|cambio|acceso)|pediste (este|el|un) (codigo|cambio))', "(wasn'?t|was not|only if it was) you\\b", "(did not|didn'?t) (request|recognize|authorize) (this|the|a) (code|change|login|sign|device|activity)", 'protege (tu|su) cuenta', '(si|if) (usted |tu |ud )?no (lo )?(hizo|hiciste|fue usted|solicito|realizo|autorizo)', "(don'?t|do not) recognize (it|this)", 'recent (activity|sessions)', 'nadie (\\w+ ){0,5}(te|se) lo (va a pedir|pedira)', '(acceso|accesos|ingreso) a tu cuenta', '(your|tu|su) account (\\w+ ){0,3}(was|has been) (\\w+ ){0,2}(accessed|changed|updated|linked)', '(nuevo|cambio de) (correo|celular|telefono|numero) (\\w+ ){0,3}(en|de|para) (tu|su) (cuenta|perfil)', 'secure your account',
  '(aplicacion|app|application|terceros) (\\w+ ){0,6}(acceso|access|permisos?|permission) (\\w+ ){0,4}(cuenta|account|datos|google|github|repositor\\w+)', '(concediste|otorgaste|autorizaste|granted) (\\w+ ){0,4}(acceso|permisos?|access|aplicacion|app)', 'problemas para (iniciar sesion|entrar|ingresar|acceder)', 'volver a entrar (a|en) tu', 'sesion(es)? (abiertas?|activas?|cerradas?)', 'cerramos (todas )?(tu|tus|las) sesion\\w*',
]);

/** Un código para entrar: la palabra, el código cerca y una pista de que es de un solo uso. */
function traeCodigoDeAcceso_(texto) {
  if (/descuento|cupon|promocion|discount|promo code|\bguia\b|\breservas?\b|reservation|booking|itinerary|check-?in|vuelo|flight|your stay|codigo (postal|promocional|del curso|de vestimenta)|door code/.test(texto)) return false;
  return /\b(codigos?|code|pin|clave|digita|ingresa|introduce|escribe|usa|enter|use)\b[^\n]{0,60}?\b(\d{4,8}|\d{3}[ -]\d{3}|(?=[a-z]*\d)(?=\d*[a-z])[a-z\d]{5,8})\b/.test(texto) &&
    /verific|confirm|acced|acceso|ingres[ao]r?\b|iniciar|entrar|log ?in|sign|una sola vez|un solo uso|(vence|expira|caduca|valido) (en|por) \d+ (min|seg|hora)|expires? in|valid for|no lo compartas|never share|do not share/.test(texto);
}

function distintas_(texto, regex) {
  return new Set(texto.match(regex) || []);
}

function pareceSalud_(texto) {
  const base = distintas_(texto, SALUD_BASE);
  return base.size > 1 || (base.size === 1 && distintas_(texto, SALUD_APOYO).size > 0);
}

/**
 * dominios, remitente y texto valen siempre. clara y probable son listas más amplias: solo cuentan
 * si el correo no trata de empleo ni es contenido general, y miran el comienzo, porque los pies de
 * página de cualquier correo repiten esas frases.
 */
const SENSIBLES = [
  {
    categoria: 'salud',
    motivo: 'Trata de salud',
    dominios: ['epssura.com', 'epssura.com.co', 'nuevaeps.com.co', 'saludtotal.com.co', 'famisanar.com.co',
      'colsanitas.com', 'epssanitas.com', 'compensarsalud.com', 'coosalud.com', 'colmedica.com', 'medplus.com.co', 'aliansalud.com.co',
      'mutualser.com', 'capitalsalud.gov.co', 'profamilia.org.co', 'cruzverde.com.co', 'larebajavirtual.com', 'idime.com.co', 'colcan.com', 'doctoralia.co', 'keralty.com', 'cigna.com', 'cafam.com.co', 'sura.com.co', 'coomeva.com.co', 'cafesalud.com.co'],
    remitente: /\b(eps|ips|laboratorio clinico|hospital\w*|clinica|psicolog\w+|psic\.|odonto\w+|dental|dentist\w*|optica|optometr\w+|drogueria\w*|farmacia\w*|vacuna\w*|medic[oa]s?|centro medico|medicina prepagada|pediatr\w+|fisio\w*|dermat\w+|ginecol\w+|cardio\w+|oncolog\w+|radiolog\w+|imagenes diagnosticas|consultorio(?! (juridic|contable))|terapias?|medical|clinic|pharmacy|diagnostic\w*|dental|therapy|wellness center)\b/,
    clara: SALUD_CLARA,
    probable: pareceSalud_,
    texto: /\bcitas? (medica|de (medicina|odontologia|control|especialista))|historia clinica|resultados? de (tu |tus |la |los )?(laboratorio|examen|examenes|biopsia)|autorizacion de servicios|(formula|orden|incapacidad) medica|diagnostico medico|\btu (terapia|sesion de terapia)\b|en terapia\b|(certificado|carne|esquema) de vacuna\w*|\btus? (medicamentos?|vacunas?)\b|examen visual/,
  },
  {
    categoria: 'seguridad_cuentas',
    motivo: 'Código o aviso de seguridad de una cuenta',
    dominios: ['accounts.google.com', 'anthropic.com'],
    remitente: /<?noreply-accounts@google\.com>?$|<(security|account-?security)[\w.-]*@|@(accountprotection|accounts?|id)\.(microsoft|google|apple|amazon)\./,
    clara: SEGURIDAD_CLARA,
    probable: (t) => SEGURIDAD_PROBABLE.test(t) || traeCodigoDeAcceso_(t),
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
  const inicio = texto.slice(0, 1500);
  const empleo = PORTALES_EMPLEO.some((d) => coincideDominio(dominio, d)) || TEMA_EMPLEO.test(inicio);
  // Una palabra suelta como “taller” no basta en el cuerpo; en el asunto o el remitente, sí.
  const general = TEMA_GENERAL.test(normalizar(correo.asunto)) || /\b(boletin(es)?|newsletter|noticias|news|promociones|marketing)\b/.test(remitente) ||
    distintas_(inicio, new RegExp(TEMA_GENERAL.source, 'g')).size > 1;
  const ajeno = empleo || general;
  for (const s of SENSIBLES) {
    // Una clínica que contrata no convierte la vacante en un correo de salud.
    const porRemitente = s.dominios.some((d) => coincideDominio(dominio, d)) || !!(s.remitente && s.remitente.test(remitente));
    if ((porRemitente && !(empleo && s.categoria === 'salud')) || s.texto.test(texto) ||
        (s.clara && !ajeno && s.clara.test(inicio)) || (s.probable && !ajeno && s.probable(inicio))) {
      // Lo sensible no sale de Google aunque su categoría esté desactivada.
      return { category: categoriaActiva(s.categoria) ? s.categoria : 'por_revisar', reason: s.motivo, source: 'sensible' };
    }
  }
  return null;
}

const CORREO_PERSONAL = ['gmail.com', 'googlemail.com', 'hotmail.com', 'hotmail.es', 'outlook.com', 'outlook.es', 'live.com', 'msn.com', 'yahoo.com', 'yahoo.es', 'yahoo.com.co',
  'icloud.com', 'me.com', 'aol.com', 'proton.me', 'protonmail.com', 'gmx.com', 'zoho.com'];

/** Lo escribe una persona desde un correo gratuito, no un negocio ni un sistema. */
function mensajePersonal(correo) {
  const [usuario, dominio] = direccionDe(correo.de).split('@');
  return CORREO_PERSONAL.includes(dominio) && !/^(no-?reply|info|ventas|contacto|facturacion|pedidos|notificacion\w*|alertas?|soporte|citas|reservas|admin\w*|tienda|seleccion|talento\w*|rrhh|empleos?|reclutamiento)/.test(usuario);
}

/**
 * Ninguna lista de palabras reconoce todo lo íntimo que cuenta una persona. Por eso sus
 * mensajes no salen de Google, salvo que traten de un empleo: ahí la IA sí hace falta.
 */
function decidirPersonal(correo) {
  if (!mensajePersonal(correo)) return null;
  const texto = normalizar(correo.asunto + ' ' + String(correo.texto || '').slice(0, 3000));
  if (TEMA_EMPLEO.test(texto) || SENAL_FUERTE.test(texto)) return null;
  return categoriaActiva('personas') ? { category: 'personas', reason: 'Mensaje de una persona', source: 'regla', rule: 'personas' } :
    { category: 'por_revisar', reason: 'Mensaje de una persona: no se envía a la IA', source: 'revision' };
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
