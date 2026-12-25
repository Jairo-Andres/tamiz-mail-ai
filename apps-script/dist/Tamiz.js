/** Tamiz Mail AI: todos los archivos en uno, para pegar en el editor. Generado. */

/** Archivo generado desde config/. No lo edites a mano. */
const CATEGORIAS_BASE = [
  {
    "id": "proceso_activo",
    "nombre": "Proceso activo",
    "descripcion": "Entrevistas, pruebas técnicas y respuestas personales de empresas sobre una candidatura",
    "archivar": false,
    "prioridad": "alta",
    "solo_reglas": false,
    "recordar": true
  },
  {
    "id": "postulaciones_enviadas",
    "nombre": "Postulaciones enviadas",
    "descripcion": "Confirmaciones automáticas de que una solicitud de empleo se envió o se recibió, y sus encuestas de seguimiento",
    "archivar": true,
    "prioridad": "baja",
    "solo_reglas": false
  },
  {
    "id": "alertas_empleo",
    "nombre": "Alertas de empleo",
    "descripcion": "Listas automáticas de vacantes nuevas de portales de empleo",
    "archivar": true,
    "prioridad": "media",
    "solo_reglas": false,
    "resumen": "lista"
  },
  {
    "id": "seguridad_cuentas",
    "nombre": "Seguridad y cuentas",
    "descripcion": "Códigos, inicios de sesión y avisos de cuentas",
    "archivar": false,
    "prioridad": "alta",
    "solo_reglas": true
  },
  {
    "id": "salud",
    "nombre": "Salud",
    "descripcion": "EPS, citas y resultados médicos",
    "archivar": false,
    "prioridad": "alta",
    "solo_reglas": true
  },
  {
    "id": "estudio_becas",
    "nombre": "Estudio y becas",
    "descripcion": "Universidad, matrículas y convocatorias de becas",
    "archivar": false,
    "prioridad": "alta",
    "solo_reglas": false
  },
  {
    "id": "pagos_compras",
    "nombre": "Pagos y compras",
    "descripcion": "Facturas, recibos, pedidos y extractos",
    "archivar": false,
    "prioridad": "media",
    "solo_reglas": false
  },
  {
    "id": "promociones_redes",
    "nombre": "Promociones y redes",
    "descripcion": "Publicidad, boletines, reacciones e invitaciones de redes sociales",
    "archivar": true,
    "prioridad": "baja",
    "solo_reglas": false
  },
  {
    "id": "por_revisar",
    "nombre": "Por revisar",
    "descripcion": "Casos dudosos",
    "archivar": false,
    "prioridad": "media",
    "solo_reglas": false,
    "resumen": "lista"
  }
];
const CATEGORIAS_EXTRA = [
  {
    "id": "personas",
    "nombre": "Personas",
    "descripcion": "Mensajes escritos por una persona conocida: familia, amistades o conocidos",
    "archivar": false,
    "prioridad": "alta",
    "solo_reglas": false,
    "recordar": true
  },
  {
    "id": "facturas_servicios",
    "nombre": "Facturas y servicios",
    "descripcion": "Recibos por pagar de luz, agua, gas, internet, telefonía, arriendo o administración, con fecha límite",
    "archivar": false,
    "prioridad": "alta",
    "solo_reglas": false
  },
  {
    "id": "tramites_documentos",
    "nombre": "Trámites y documentos",
    "descripcion": "Impuestos, seguros, contratos, entidades públicas, vehículos y otros papeles con plazo",
    "archivar": false,
    "prioridad": "alta",
    "solo_reglas": false
  },
  {
    "id": "compras_envios",
    "nombre": "Compras y envíos",
    "descripcion": "Pedidos, entregas, cambios y garantías de compras en línea",
    "archivar": false,
    "prioridad": "media",
    "solo_reglas": false
  },
  {
    "id": "viajes_eventos",
    "nombre": "Viajes y eventos",
    "descripcion": "Reservas, tiquetes, boletas e invitaciones con fecha",
    "archivar": false,
    "prioridad": "media",
    "solo_reglas": false
  },
  {
    "id": "boletines",
    "nombre": "Boletines y lecturas",
    "descripcion": "Boletines y resúmenes de contenido a los que la persona se suscribió para leer",
    "archivar": false,
    "prioridad": "baja",
    "solo_reglas": false
  },
  {
    "id": "clases_entregas",
    "nombre": "Clases y entregas",
    "descripcion": "Avisos de cursos en marcha: tareas, notas, horarios y mensajes de docentes",
    "archivar": false,
    "prioridad": "alta",
    "solo_reglas": false,
    "recordar": true
  },
  {
    "id": "clientes",
    "nombre": "Clientes",
    "descripcion": "Preguntas, pedidos y respuestas de clientes o personas interesadas en comprar",
    "archivar": false,
    "prioridad": "alta",
    "solo_reglas": false,
    "recordar": true
  },
  {
    "id": "proveedores",
    "nombre": "Proveedores",
    "descripcion": "Cotizaciones, cuentas de cobro y mensajes de proveedores o contratistas",
    "archivar": false,
    "prioridad": "media",
    "solo_reglas": false,
    "recordar": true
  },
  {
    "id": "reuniones",
    "nombre": "Reuniones y agenda",
    "descripcion": "Invitaciones, cambios y notas de reuniones",
    "archivar": false,
    "prioridad": "alta",
    "solo_reglas": false
  }
];
const PERFILES = {
  "empleo": {
    "nombre": "Búsqueda de empleo",
    "categorias": [
      "proceso_activo",
      "postulaciones_enviadas",
      "alertas_empleo",
      "estudio_becas",
      "pagos_compras",
      "promociones_redes"
    ]
  },
  "personal": {
    "nombre": "Personal",
    "categorias": [
      "personas",
      "facturas_servicios",
      "tramites_documentos",
      "pagos_compras",
      "compras_envios",
      "viajes_eventos",
      "boletines",
      "promociones_redes"
    ]
  },
  "estudio": {
    "nombre": "Estudio",
    "categorias": [
      "clases_entregas",
      "estudio_becas",
      "personas",
      "pagos_compras",
      "boletines",
      "promociones_redes"
    ]
  },
  "negocio": {
    "nombre": "Trabajo o negocio",
    "categorias": [
      "clientes",
      "reuniones",
      "proveedores",
      "pagos_compras",
      "tramites_documentos",
      "boletines",
      "promociones_redes"
    ]
  },
  "vacio": {
    "nombre": "Vacío, para que el análisis sugiera todo",
    "categorias": [
      "pagos_compras",
      "promociones_redes"
    ]
  }
};
// Las de esta cuenta. leerConfig_() las cambia por las de la pestaña Categorias.
let CATEGORIAS = CATEGORIAS_BASE;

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

/**
 * Enmascarado de datos personales. Funciones puras.
 * Es una barrera, no una garantía: después se llama a quedanDatos() y,
 * si queda algo sospechoso, el correo no se envía.
 */

const NOMBRES = ('Adriana Alba Alberto Alejandra Alejandro Alexander Alexandra Alfonso Alfredo Alicia Álvaro Amanda Ana Andrea ' +
  'Andrés Ángela Angélica Antonio Armando Arturo Astrid Beatriz Bernardo Brayan Bryan Camila Camilo Carlos Carmen Carolina ' +
  'Catalina Cecilia César Claudia Clara Cristian Cristina Dalia Daniel Daniela David Diana Diego Edgar Edison Eduardo Elena ' +
  'Eliana Elizabeth Emilio Enrique Erika Esteban Esther Fabián Fabio Felipe Fernanda Fernando Francisco Gabriel Gabriela ' +
  'Germán Gilberto Gina Gloria Gonzalo Guillermo Gustavo Harold Héctor Henry Hernán Hugo Ignacio Inés Irene Isabel Isabella ' +
  'Iván Jaime Jairo James Javier Jenny Jennifer Jessica Jesús Jhon Joaquín Johana John Jonathan Jorge José Juan Juana Julia ' +
  'Julián Juliana Julio Karen Karina Katherine Laura Leidy Leonardo Leticia Lina Liliana Lorena Lucas Lucía Luis Luisa Luz ' +
  'Magdalena Manuel Manuela Marcela Marco Marcos Margarita María Mariana Mario Marta Martha Martín Mateo Mauricio Melissa ' +
  'Mercedes Miguel Milena Mónica Nancy Natalia Nelson Nicolás Nicole Nora Olga Omar Orlando Óscar Pablo Paola Patricia Paula ' +
  'Pedro Pilar Rafael Ramiro Ramón Raúl Ricardo Roberto Rocío Rodrigo Rosa Rubén Samuel Sandra Santiago Sara Sebastián ' +
  'Sergio Silvia Simón Sofía Sonia Susana Tatiana Teresa Tomás Valentina Valeria Vanessa Verónica Vicente Víctor Viviana ' +
  'Wilson Ximena Yolanda Yuliana ' +
  'Abel Abraham Adolfo Adrián Agustín Aída Alan Albeiro Aldemar Alexis Alirio Alix Alonso Amparo Anderson Ángel Angie Anyi Ariel Armida Aura Aurora ' +
  'Bairon Benjamín Bertha Blanca Boris Brenda Carlota Celina Charles Ciro Consuelo Cristóbal Damián Danilo Danna Darío Darwin Dayana Deisy Delia Derly ' +
  'Dilan Dora Doris Duván Duvan Edelmira Edinson Edith Eduar Edwin Efraín Elías Elkin Elsa Elvira Emanuel Emilia Emmanuel Ernesto Estefanía Estela Eugenia ' +
  'Eva Evelyn Ezequiel Fanny Farid Federico Félix Ferney Flor Franklin Freddy Fredy Geraldine Giovanni Gisela Gladys Graciela Greta Hamilton Heidy Heiner ' +
  'Helena Hermes Hernando Hilda Humberto Ilse Ingrid Isaac Ismael Jackson Jacobo Jader Jair Jazmín Jeferson Jefferson Jeison Jenifer Jeny Jerónimo Jhoan ' +
  'Jhonatan Jhonier Joan Joel Johan Johanna Johnny Jonier José Josefina Josué Judith Julieth Kelly Kevin Laureano Leandro Leider Leonel Leonor Lidia Ligia ' +
  'Lilia Lisandro Lizeth Lucero Lucía Luciana Luzmila Mabel Maicol Maira Marcelo Mariela Marina Marisol Maritza Marleny Marlon Matías Maximiliano Mayra ' +
  'Michael Michel Mireya Miriam Moisés Myriam Nathalia Nathaly Nelly Néstor Neyla Nidia Nilson Noemí Norberto Norma Nubia Octavio Odalis Olivia Osvaldo ' +
  'Oswaldo Paulina Piedad Priscila Raquel Rebeca Reinaldo Renata Robinson Rodolfo Rogelio Rolando Román Rosalba Rosario Roxana Salomé Salvador Saúl Shirley ' +
  'Stefany Stella Steven Stiven Tania Tiberio Ulises Uriel Valentín Vicky Virginia Vladimir Walter Weimar Wilfer William Wilmer Yadira Yamid Yamile Yaneth ' +
  'Yasmín Yeimy Yeison Yenny Yerson Yesenia Yesica Yesid Yineth Yurany Yurley Zoraida Zuleima Zulma ' +
  'Aaron Adela Adelaida Adele Ahmed Aisha Akira Alcira Alejo Alessandro Alfonsina Alina Alisson Amalia Amelia Amina Amy Anabel Anacaona Anahí Anastasia Andreas Anna Anselmo Antonella Antonia Aquiles Araceli Arcadio Arcesio Argemiro Aristides ' +
  'Arnulfo Ashley Atahualpa Augusto Aurelio Azucena Baltazar Bárbara Bartolomé Basilio Belarmino Belén Benito Benicio Benjamin Berenice Bernarda Bernabé Bienvenido Brandon Brian Briceida Bruno Candelaria Carla Carlo Carol Casimiro Catherine Celestino Celia ' +
  'Chiara Chloe Christian Christopher Cindy Cipriano Claudio Clemencia Clemente Clotilde Concepción Constanza Cornelio Cuauhtémoc Cynthia Dagoberto Dailer Dairo Damaris Daniella Debora Demetrio Denis Dennis Devon Digna Dionisio Dmitri Domingo Dominic Donato ' +
  'Edelberto Edgardo Edna Eladio Eleazar Eleonora Eliécer Elisa Elizabet Eloísa Emiliana Emiliano Emily Emma Encarnación Enoc Epifanio Erasmo Eric Erick Ernestina Esmeralda Esperanza Esteban Estefany Estiven Ethan Etelvina Eufemia Eulalia Eulogio Eunice Eusebio Evangelina Evaristo ' +
  'Fabiana Fabiola Fatima Fátima Faustino Fausto Feliciano Felicia Felisa Fermín Fidel Filomena Florentino Florinda Francesca Francesco Franco Frank Gael Gareth Genaro Genoveva George Gerardo Gerónimo Gertrudis Giovanna Giulia Gregorio Gregory Griselda Guadalupe Guido Gumersindo ' +
  'Hannah Hans Haroldo Hassan Heriberto Herminia Hermógenes Hiroshi Hipólito Horacio Hortensia Ibrahim Idalia Ignacia Ildefonso Iñaki Iris Irma Isaías Isidora Isidro Itzel Ivana Ivonne Jacinta Jacinto Jack Jacqueline Jaison Janeth Jasmine Jean Jeimy Jeremías Jeremy Jerson Jessenia Jhon Jhony ' +
  'Joaquina Jonás Jordan Joseph Joshua Josefa Jovita Juanita Juancho Julián Justina Justino Kamila Karla Karol Kate Keila Keiner Kelis Kenia Kenji Kenneth Kiara Klaus Kwame Lars Laurent Lázaro Leah Leila Leon Leonela Leonidas Leopoldo Leslie Leyder Liam Libardo Linda Lina Lisa Lizbeth Lorenza Lorenzo ' +
  'Lourdes Lucrecia Luciano Lucila Lucrecia Ludmila Luigi Luisana Macarena Magaly Magnolia Malcolm Manolo Marcelina Marcelino Marcia Margot Mariano Maribel Mario Marianella Maricela Marlene Marlen Marta Mary Mateus Matilde Matthew Mauro Maximino Mayerly Mei Melany Melba Melisa Melquiades Mercedes ' +
  'Micaela Miguelina Milagros Milton Mohamed Mohammed Mónica Muriel Nabor Nadia Naomi Natacha Natasha Natividad Nayibe Nazareth Nelcy Nepomuceno Nereida Nestor Nguyen Nicanor Nicolasa Nina Nkechi Noah Noel Noelia Obdulio Ofelia Olga Oliver Oliverio Olimpo Omaira Onofre Orfilia Oriana Orlinda Osiris Otilia Otoniel ' +
  'Pascual Pastora Patrick Paul Paulo Pavel Pedro Penélope Perla Peter Petra Petrona Philip Pierre Plácida Plácido Policarpo Porfirio Primitivo Priya Priyanka Prudencia Quetzal Rachel Raimundo Raj Ramona Randy Raúl Rebecca Regina Remedios Reyna Richard Rigoberto Rita Robert Roberta Rocco Roger Romelia Ronald Rosalía Rosalina Rosana Rosmery Rosendo Roque Rufino Ruth Ryan ' +
  'Sabina Sabrina Saida Salma Samanta Samantha Samir Sarah Saray Satoshi Sean Segundo Selena Serafín Severiano Severino Sigifredo Sigrid Silvana Silvestre Simona Sinforoso Sixta Socorro Sofia Soledad Sophia Sophie Stefan Stefania Stephanie Stephen Sumapaz Susan Sven Tadeo Tamara Tarcisio Telmo Teodoro Teófilo Thandiwe Thiago Thomas Tiago Timoteo Tobías Toribio Trinidad Tupac Úrsula ' +
  'Valentino Valerio Vera Verena Víctor Vilma Violeta Visitación Vivian Waldina Wanda Wayra Wei Wendy Wilber Willian Wilman Xiomara Yadir Yahaira Yair Yamileth Yanira Yaritza Yeferson Yeimi Yerlis Yilmar Yohana Yolima Yorleny Yuki Yuleidy Yuliza Yulieth Yuri Yurani Yurleidy Zacarías Zenaida Zoe Zunilda ' +
  'Aitana Akio Alain Alba Aleksander Alessia Alexandre Alice Amara Ananya Anders Andrew Angelo Anthony Arjun Arthur Astou Ayana Ayumi Bastien Ben Beto Björn Brigitte Caitlin Caroline Celeste Chelo Chela Chidi Chinedu Colin Craig Dante Delfina Diane Dieter Dylan Edilberto Edilma Edson Eliot Elliot Elton Emeka ' +
  'Emre Enzo Erik Esteven Fabrizio Faustina Fatou Fernanda Finn Florence Fred Gabriele Geiner Gerson Giselle Grace Graham Greta Guillaume Gustaf Haruki Harinson Harrison Harry Heiko Helen Henri Hernando Hugh Ian Ikram Imani Ines Ingeborg Isaura Ivar Jairzinho Jamal James Jan Jane Janet Jason Jaya Jelena Jens Jerome Jim ' +
  'Joanna Joaquim Joe Johann Jorgen Josephine Julie Juliette Jun Jürgen Kai Kaori Karim Kathleen Katya Kayla Keith Kerstin Khadija Kim Kofi Kristen Kurt Kyle Lakshmi Lamine Laurence Lena Leo Leopold Leyla Lin Ling Lionel Logan Lola Louis Louise Luca Lucie Lukas Luke Mads Mahmoud Maite Malik Maren Margaret Marie Marina Mark Marlene Martina ' +
  'Mason Matthias Max Maya Megan Mehmet Mia Mike Miles Milo Min Mira Mirko Mohan Monique Musa Nayeli Neil Ngozi Nia Niamh Nico Nicola Nils Nisha Nuria Oluwaseun Omari Owen Paco Pamela Paolo Pascal Pauline Pepe Pete Philippe Pietro Pilar Quintín Rahul Ravi Renzo Rick Robin Rosario Ross Roy Ruby Salome Salvatore Sandeep Sanjay ' +
  'Scott Sebastian Sergei Shakira Sheila Sigurd Simon Sindy Sonja Stan Steve Suresh Suzanne Sylvia Takeshi Tariq Tatyana Ted Tim Tina Tobias Tom Tony Toño Trevor Uma Ute Victoria Vikram Vincent Vinicius Wade Walid Waleska Wendell Wilhelm Yair Yasmin Yasmina Yeray Yesica Yoko Yolande Yosef Youssef Yusuf Zara Zeynep Zuly').split(' ');

// Con un apellido frecuente se oculta también la palabra que va antes, aunque el nombre no esté en la lista.
const APELLIDOS_FRECUENTES = ('Acevedo Acosta Agudelo Aguilar Aguirre Álvarez Angulo Arango Arboleda Arciniegas Ardila Arias Aristizábal Ávila Ballesteros Barrera ' +
  'Barrios Bautista Becerra Bedoya Beltrán Benavides Bermúdez Betancourt Blanco Bonilla Botero Buitrago Bustamante Caballero Cabrera Caicedo Calderón Camacho Campos ' +
  'Cano Cárdenas Cardona Carrillo Carvajal Castaño Castellanos Castro Ceballos Chávez Contreras Córdoba Correa Cortés Cruz Cuesta Cuéllar Delgado Díaz ' +
  'Domínguez Duarte Duque Echeverry Escobar Espinosa Espitia Estrada Fajardo Fernández Figueroa Flórez Fonseca Forero Franco Galeano Galindo Gallego Gálvez Gamboa ' +
  'Garcés García Garzón Gaviria Gil Giraldo Gómez González Granados Guerra Guerrero Guevara Gutiérrez Guzmán Henao Hernández Herrera Hinestroza Hoyos Hurtado ' +
  'Ibáñez Jaramillo Jiménez Ladino Lara León Londoño López Lozano Lucumí Luna Machado Marín Márquez Martínez Mejía Méndez Mendoza Meneses Mesa Molina Moncada ' +
  'Montenegro Montoya Mora Morales Moreno Mosquera Muñoz Murcia Murillo Naranjo Narváez Navarro Navia Nieto Niño Núñez Obando Ocampo Ochoa Ordóñez Orozco Ortega Ortiz ' +
  'Osorio Ospina Ospino Oviedo Pacheco Padilla Páez Palacio Palacios Palomeque Palomino Pardo Parra Patiño Pedraza Peña Peñaloza Perdomo Perea Pérez Pineda Pinto Pinzón ' +
  'Plata Polanco Posada Prieto Pulido Quiñones Quintero Quiroga Ramírez Ramos Rendón Rentería Restrepo Reyes Riascos Rincón Ríos Riquelme Rivas Rivera Roa Robles ' +
  'Rodríguez Rojas Roldán Romero Rosero Rueda Ruiz Salamanca Salas Salazar Salcedo Salgado Salinas Sánchez Sandoval Santos Sarmiento Sepúlveda Serrano Sierra Silva ' +
  'Solano Solarte Sosa Soto Suárez Tapias Tobón Toro Torres Tovar Trujillo Uribe Urrego Valderrama Valencia Vallejo Varela Vargas Vásquez Vega Velandia Velásquez ' +
  'Vélez Vera Vergara Viáfara Villa Villalobos Villamizar Villegas Yepes Zambrano Zapata Zuluaga ' +
  'Agualongo Aguablanca Anaya Angarita Arroyo Arrechea Asprilla Balanta Banguera Barco Barragán Bastidas Benítez Bolaños Borja Bravo Burbano Burgos Bustos Caballero Calambás Cantillo Caro Carabalí Casas Castillo Certuche Chaparro Chindoy Chocué Cifuentes Colorado Copete Coronado Correal Cortázar Cuero Cuetia Dagua ' +
  'Domicó Durán Epiayú Epieyú Escarpeta Espejo Fierro Franky Gaitán Galvis Góngora Granja Grueso Guejia Guazá Hidalgo Holguín Ipuana Izquierdo Jacanamijoy Jamioy Jansasoy Jojoa Juagibioy Jusayú Lasso Leal Lerma Lozada Lugo Maturana Medina Micolta Mina Minotta Montaño Moya Muchavisoy Mutumbajoy Nupán Olarte Orobio Orjuela Otálora ' +
  'Paí Palma Pabón Paredes Paz Pechené Perlaza Piamba Pizarro Popayán Portilla Pushaina Quiñónez Quintana Quira Rengifo Revelo Rengifo Riaño Rosas Saavedra Santacruz Segura Sinisterra Tandioy Taborda Tejada Téllez Tenorio Tique Tombé Troches Tunubalá Uriana Urrutia Usme Valdés Valverde Velasco Vidal Viveros Yalanda Yatacué Yule Zabala Zamora Zúñiga').split(' ');

// Lo que un aviso dice que hizo alguien: “Fulana Pérez te envió un mensaje”.
const HACE_ALGO = '(?:te (?:envi|invit|mencion|escrib|recomend|compart)|quiere (?:conectar|contactar)|reaccion|coment|public|nos (?:compart|recomend)|ha (?:enviad|publicad|compartid)|sent you|commented|reacted|wants to|invited you)';

// Lo que va antes de un nombre: tratamientos, oficios, parentescos y verbos que piden una persona.
const TRATO = '(?:profes?(?:or|ora)?|prof\\.|doctora?|dra?\\.|ingenier[oa]|ing\\.|licenciad[oa]|lic\\.|arquitect[oa]|arq\\.|abogad[oa]|don|doña|dona|señor(?:a|ita)?|sra?\\.|srta\\.|t[ií][oa]|prim[oa]|abuel(?:o|a|ita|ito)|herman(?:o|a|ita|ito)|cuñad[oa]|suegr[oa]|sobrin[oa]|niet[oa]|ahijad[oa]|padrino|madrina|comadre|compadre|novi[oa]|espos[oa]|hij[oa]|vecin[oa]|coach|patr[oó]n|' +
  'padre|pastor|hermana|mam[áa]|pap[áa]|mami|papi|parcer[oa]|compañer[oa]|anfitri[oó]n(?:a)?|conductora?|due[ñn][oa]|pasajer[oa]|paciente|titular|beneficiari[oa]|atte\\.|mr\\.?|mrs\\.?|ms\\.?|miss|professor|uncle|aunt|grandma|grandpa|cousin|neighbou?r|host|driver|roommate|brother|sister|son|daughter|little|passenger|traveler|guest)';
const PIDE_PERSONA = '(?:say hi to|ask for|regards to|reach out to|talk to|meet with|on behalf of|sincerely,?|regards,?|best,|cheers,|thanks,|love,|saludos a|saluda a|saludos,|atentamente,?|cordialmente,?|att[.:]|abrazos?,|besos?,|cari[ñn]os,|gracias,|pregunta(?:r)? por|preguntes? por|d[ií]le a|av[ií]sale a|escr[ií]bele a|p[ií]del[oa]s? a|p[ií]dasel[oa] a|ll[aá]mal[oa]? a|de parte de|a nombre de|a cargo de|recibe:?|recibi[oó]:?|remitente:|destinatari[oa]:|nombre:|(?:primer |segundo )?apellidos?[,:]?|pasajer[oa]s?:|name:|firma:)';
const NOMBRE_MES = '(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|sep?tiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)';

const L = '\\p{L}';
const CAP = '\\p{Lu}[\\p{L}’\'-]+';
const APELLIDOS = '(?:[ \\t]+(?:(?:de|del|la|las|los|y)[ \\t]+){0,2}' + CAP + '){0,3}';

function escaparRegex_(t) {
  return String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

let nombresListos_ = '';
/** La lista es larga: se arma una sola vez por ejecución. */
function regexNombres_() {
  if (!nombresListos_) nombresListos_ = variantesNombre_(conDiminutivos_(NOMBRES));
  return nombresListos_;
}

/** La primera letra puede ir en mayúscula o minúscula; el resto del patrón distingue los nombres. */
function insensible_(patron) {
  return patron.replace(/(^\(\?:|\|)(\p{Ll})/gu, (m, a, b) => a + '[' + b + b.toUpperCase() + ']');
}

// Sin los que también son palabras corrientes.
const AMBIGUOS = ('alba amparo angel aura aurora blanca clara concepción consuelo cruz dalia domingo dulce elena esperanza estela eva flor franco gloria iris jordan leon linda lourdes luz magnolia mercedes milagros mar mei natividad nieves noel norma olimpo ' +
  'paz perla pilar piedad quetzal remedios rosa rosario salvador santiago segundo socorro sol soledad sumapaz trinidad vera victoria violeta visitación bienvenido clemente cristina fidel justina lucero marina marco marcos pastora plácido prudencia primitivo silvestre ' +
  'valentino israel jean juan may mateus raj roque will lisa rita simón').split(' ');
const EN_MINUSCULA = NOMBRES.map((n) => n.toLowerCase()).filter((n) => n.length > 3 && !AMBIGUOS.includes(n))
  .reduce((xs, n) => xs.concat(n, n.normalize('NFD').replace(/[\u0300-\u036f]/g, '')), []).filter((n, i, xs) => xs.indexOf(n) === i).sort((a, b) => b.length - a.length).join('|');

/** Lucianita, Carlitos: el diminutivo de un nombre también es un nombre. */
function conDiminutivos_(nombres) {
  return nombres.concat(nombres.filter((n) => n.length > 3 && /[ao]$/.test(n)).map((n) => n.slice(0, -1) + (n.endsWith('a') ? 'ita' : 'ito')), ['Carlitos', 'Luchito', 'Andresito', 'Danielito', 'Migue', 'Juancho', 'Pacho', 'Nando', 'Lucho', 'Mafe', 'Majo', 'Caro', 'Dani', 'Sebas', 'Cami', 'Vale', 'Nata', 'Lau', 'Juli', 'Pipe', 'Santi', 'Mateito', 'Moni', 'Pao', 'Tati', 'Gabo', 'Memo', 'Quique', 'Chepe', 'Nacho']);
}

function variantesNombre_(nombres) {
  const salida = new Set();
  nombres.forEach((n) => {
    if (!n) return;
    salida.add(n);
    salida.add(n.normalize('NFD').replace(/[\u0300-\u036f]/g, ''));
  });
  [...salida].forEach((n) => salida.add(n.toUpperCase()));
  return [...salida].sort((a, b) => b.length - a.length).map(escaparRegex_).join('|');
}

/**
 * opciones.nombres: nombres del dueño y del remitente que siempre se ocultan.
 * opciones.numerar: usa [PERSONA_1], [PERSONA_2]... y devuelve el mapa para
 * restaurarlos dentro de Google (borradores).
 */
function enmascarar(texto, opciones) {
  const op = opciones || {};
  const mapa = {};
  const cuenta = {};
  const poner = (tipo, valor) => {
    if (!op.numerar) return '[' + tipo + ']';
    const previo = Object.keys(mapa).find((k) => mapa[k] === valor && k.startsWith('[' + tipo));
    if (previo) return previo;
    cuenta[tipo] = (cuenta[tipo] || 0) + 1;
    const marca = '[' + tipo + '_' + cuenta[tipo] + ']';
    mapa[marca] = valor;
    return marca;
  };
  const cambiar = (t, regex, tipo) => t.replace(regex, (m) => poner(tipo, m));

  let t = String(texto || '').replace(/[\u200b-\u200f\u2060\ufeff\u00ad\u034f]/g, '').replace(/\r/g, '');
  t = cambiar(t, /(?:https?:\/\/|www\.)[^\s<>"')\]]+/gi, 'ENLACE');
  t = cambiar(t, /[\p{L}\d._%+-]+@[\p{L}\d.-]+\.[\p{L}]{2,}/gu, 'CORREO');
  t = cambiar(t, new RegExp('(?<!' + L + ')(?:calle|cll|cl|carrera|cra|kra|kr|avenida|av|diagonal|diag|dg|transversal|transv|tv|circular)\\.? *\\d+ *[a-z]?(?: *(?:bis|sur|norte|este|oeste))? *(?:#|n[o°º]\\.?|nro\\.?|con|-) *\\d+ *[a-z]?(?: *- *\\d+)?', 'giu'), 'DIRECCION');
  const vivienda = '(?:torres?|aptos?|apartamentos?|apartaestudio|apt|bloque|interior|casa|oficina|manzana|mz|lote|piso|unit|suite|floor|building)\\.? *(?:#|n[o°º]\\.?)? *(?:\\d+[a-z]?|[a-z]\\d*)(?!' + L + '|\\d)';
  const lugar = '(?:' + CAP + '(?:[ \\t]+(?:(?:de|del|la|las|los|el)[ \\t]+){0,2}' + CAP + '){0,3})';
  const conjunto = '(?:conjunto(?: residencial| cerrado)?|edificio|urbanizaci[oó]n|condominio|unidad residencial|residencias|vereda|finca|predio|parcela|barrio|Conjunto(?: [Rr]esidencial| [Cc]errado)?|Edificio|Urbanizaci[oó]n|Condominio|Unidad [Rr]esidencial|Residencias|Vereda|Finca|Predio|Parcela|Barrio)';
  // El conjunto lleva su nombre; la torre y el apartamento pueden ir solos.
  t = cambiar(t, new RegExp('(?<!' + L + ')' + conjunto + '[ \\t]+(?:(?:de|del|la|las|los|el|La|Las|Los|El)[ \\t]+){0,2}' + lugar, 'gu'), 'DIRECCION');
  t = cambiar(t, new RegExp('(?<!' + L + ')(?:Reserva|Parque|Portal|Mirador|Balcones|Torres|Altos|Senderos|Prados|Bosques?|Villas?|Hacienda|Rinc[oó]n|Jardines|Quintas) (?:(?:de|del|la|las|los)[ \\t]+){0,2}' + lugar + '(?=,?[ \\t]+(?:torre|apto|apartamento|bloque|casa|interior))', 'gu'), 'DIRECCION');
  t = cambiar(t, new RegExp('(?<!' + L + ')' + vivienda + '(?:,?[ \\t]*(?:y |- ?)?' + vivienda + ')*', 'giu'), 'DIRECCION');
  t = cambiar(t, /(?:US|COP|EUR|USD)? ?[$€] ?\d[\d.,]*|\b(?:COP|USD|EUR) ?\d[\d.,]*|\b\d[\d.,]* ?(?:mil |millones de )?(?:COP|USD|EUR|pesos|dollars|euros)\b|\b\d[\d.,]* ?(?:mil|millones|lucas|palos)\b/g, 'MONTO');
  // Fecha con año de nacimiento posible: las de citas y vencimientos son recientes.
  t = cambiar(t, new RegExp('(?<!\\d)\\d{1,2}(?: de)? ' + NOMBRE_MES + ',?(?: del?)? (?:19\\d\\d|200\\d|201\\d)(?!\\d)|' + NOMBRE_MES + ' \\d{1,2}(?:st|nd|rd|th)?,? (?:19\\d\\d|200\\d|201\\d)(?!\\d)', 'giu'), 'FECHA');
  t = t.replace(new RegExp('((?:naci(?:[oó]|miento|d[oa])|cumplea[ñn]os|cumple(?:n)?|born|birthday|date of birth|dob)[^\\d\\n.]{0,25})(\\d{1,2}(?: de)? ' + NOMBRE_MES + '|' + NOMBRE_MES + ' \\d{1,2}(?:st|nd|rd|th)?)', 'giu'), (m, a, b) => a + poner('FECHA', b));
  // Final de una tarjeta o cuenta, y códigos cortos junto a la palabra que los anuncia.
  t = t.replace(/((?:terminad[oa]s?|termina|finaliza(?:d[oa])?|acabad[oa]|ending|ends)(?: (?:en|in|with|con))? ?|(?<![A-Za-z\d])[*•·xX]{1,12} ?)(\d{3,4})(?!\d)/g, (m, a, b) => a + poner('NUMERO', b));
  t = t.replace(/\b((?:pin|c[oó]digo|code|clave|digita|ingresa|usa|enter|use|placas?|gu[ií]a|reserva|referencia|ref|plate|booking|reservation|locator|localizador|pedido|order|orden|tiquete|ticket|contrato|contador|cliente|radicado|expediente|matr[ií]cula|serial)(?: (?:n[o°º]\.?|n[uú]mero|number|code|es|is|de reserva|:|#))*[ :#]+)((?=[A-Za-z-]*\d)[A-Za-z\d-]{3,}|[A-Z]{5,8}\b|[A-Z]{3}[ -]?\d{2,3}[A-Z]?)/giu, (m, a, b) => (/\d/.test(b) || b === b.toUpperCase() ? a + poner('CODIGO', b) : m));
  t = cambiar(t, /\b[A-Z]{3}[ -]?\d{2}[\dA-Z]\b/g, 'CODIGO');
  t = t.replace(/((?:silla|asiento|seat|habitaci[oó]n|room|puerta|gate|consultorio|parqueadero|garaje|locker|casillero)[ :#]+)([A-Z]?\d{1,4}[A-Z]?)(?![\p{L}\d])/giu, (m, a, b) => a + poner('NUMERO', b));
  t = cambiar(t, /(?<!\d)(?:\+?\d{1,3}[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{2}[ .-]?\d{2}(?!\d)/g, 'TELEFONO');
  t = cambiar(t, /\d(?:[ .,/-]?\d){4,}/g, 'NUMERO');
  // Cuatro cifras que no son un año: finales de tarjeta, claves de una puerta, contratos.
  t = cambiar(t, /(?<![\d.,:/-])(?!(?:19|20)\d\d(?!\d))\d{4}(?![\d:/%-]|[.,]\d)/g, 'NUMERO');
  t = cambiar(t, /\b(?=[A-Z0-9-]*\d)(?=[A-Z0-9-]*[A-Z])[A-Z0-9][A-Z0-9-]{3,}[A-Z0-9]\b/g, 'CODIGO');
  // Usuarios: @alguien, con guion bajo, o con punto y sin parecer un archivo o un dominio.
  t = cambiar(t, /(?<![\p{L}\d])@[\p{L}\d._]{3,}/gu, 'USUARIO');
  t = cambiar(t, /(?<![\p{L}\d[_])(?=[a-z\d.]*[a-z])[a-z\d.]+(?:_[a-z\d.]+)+(?![\p{L}\d\]])/giu, 'USUARIO');
  t = t.replace(/(?<![\p{L}\d.])[a-z]{3,}\.[a-z\d]{3,}(?![\p{L}\d.])/gu, (m) => (/\.(com|net|org|edu|gov|info|dev|app|json|html|txt|pdf|csv|xlsx|docx|example|blog|shop|store|tech|online|cloud|web|xyz|zip|png|jpg|sql|yml|toml|java)$/.test(m) ? m : poner('USUARIO', m)));
  t = t.replace(/\b((?:usuari[oa]|user(?:name| name)?|nick(?:name)?|alias|apodo|handle|perfil|profile|login)(?: (?:es|is|registrado|name))?[ :]+)((?=[a-z.]*[\d-])[a-z\d.-]{4,})/giu, (m, a, b) => a + poner('USUARIO', b));

  const propios = (op.nombres || []).map((n) => String(n || '').trim()).filter((n) => n.length > 2);
  if (propios.length) {
    t = cambiar(t, new RegExp('(?<!' + L + ')(?:' + variantesNombre_(propios) + ')(?!' + L + ')', 'giu'), 'PERSONA');
    // Usuarios hechos con un nombre propio: camilodev, ortegonc.
    const raices = propios.filter((n) => n.length > 5 && /^[\p{L}]+$/u.test(n));
    if (raices.length) t = cambiar(t, new RegExp('(?<![' + '\\p{L}\\d])[\\p{L}\\d.-]*(?:' + variantesNombre_(raices) + ')[\\p{L}\\d.-]*', 'giu'), 'USUARIO');
  }
  // Nombre frecuente y hasta tres apellidos.
  t = cambiar(t, new RegExp('(?<!' + L + ')(?:' + regexNombres_() + ')(?!' + L + ')' + APELLIDOS, 'gu'), 'PERSONA');
  t = cambiar(t, new RegExp('(?<!' + L + ')(?:' + CAP + '[ \\t]+){1,3}(?:' + variantesNombre_(APELLIDOS_FRECUENTES) + ')(?!' + L + ')(?:[ \\t]+' + CAP + ')?', 'gu'), 'PERSONA');
  t = t.replace(new RegExp('(?<!' + L + ')(' + CAP + '(?:[ \\t]+' + CAP + '){1,3}|' + CAP + '(?=[ \\t]+(?:te escrib|te mencion|sent you a message|commented)))(?=[ \\t]+' + HACE_ALGO + ')', 'gu'), (m) => poner('PERSONA', m));
  // Después de un trato o de un verbo como “pregunta por”. El trato se conserva: ayuda a clasificar.
  [TRATO, PIDE_PERSONA].forEach((lista) => {
    t = t.replace(new RegExp('((?<!' + L + ')' + insensible_(lista) + '(?:[ \\t]+(?:is|es|se llama))?[ \\t]+)(' + CAP + APELLIDOS + ')', 'gu'), (m, antes, nombre) => antes + poner('PERSONA', nombre));
  });
  // En minúscula solo si es un nombre conocido y va tras un trato o una preposición.
  t = t.replace(new RegExp('((?<!' + L + ')(?:' + insensible_(TRATO) + '|con|para|de|a|y|with|from|to|and)[ \\t]+)(' + EN_MINUSCULA + ')(?!' + L + ')', 'gu'), (m, antes, nombre) => antes + poner('PERSONA', nombre));
  // Saludos, tratamientos y presentaciones: el nombre viene después.
  t = t.replace(new RegExp('((?<!' + L + ')(?:[Hh]ola|HOLA|[Ee]stimad[oa]|[Aa]preciad[oa]|[Qq]uerid[oa]|[Ss]e[ñn]ora?|[Ss]ra?\\.|[Dd]ra?\\.|[Mm]i nombre es|[Mm]e llamo|[Hh]i|[Dd]ear)[,:]?[ \\t]+)(' + CAP + APELLIDOS + ')', 'gu'),
    (m, antes, nombre) => antes + poner('PERSONA', nombre));
  // Firma: una línea con solo dos a cuatro palabras en mayúscula inicial.
  t = t.replace(new RegExp('^([ \\t]*)(' + CAP + '(?:[ \\t]+' + CAP + '){1,3})([ \\t]*)$', 'gmu'),
    (m, a, nombre, b) => a + poner('PERSONA', nombre) + b);
  return { texto: t, mapa: mapa };
}

/** Devuelve el motivo por el que no se debe enviar, o '' si está limpio. */
function quedanDatos(texto) {
  const t = String(texto || '');
  if (/@/.test(t)) return 'Queda una posible dirección de correo';
  if (/https?:|www\./i.test(t)) return 'Queda un enlace';
  if (/\d(?:[ .,-]?\d){4,}/.test(t)) return 'Queda un número largo';
  if (/\b(cedula|pasaporte|contrasena|clave|historia clinica)\b/.test(normalizar(t))) return 'Menciona un dato delicado';
  return '';
}

/** Vuelve a poner los datos reales en un borrador, dentro de Google. */
function restaurar(texto, mapa) {
  return String(texto || '').replace(/\[[A-Z]+_\d+\]/g, (m) => (Object.prototype.hasOwnProperty.call(mapa, m) ? mapa[m] : m));
}

/** Nombre visible del remitente, si parece una persona. */
function nombreRemitente(remitente) {
  const visible = String(remitente || '').replace(/<[^<>]*>\s*$/, '').replace(/["']/g, '').trim();
  const primera = normalizar(visible.split(/\s+/)[0]);
  const palabras = visible.split(/\s+/);
  const esta = (lista, p) => lista.some((n) => normalizar(n) === normalizar(p));
  // Un correo personal, o una dirección hecha con el nombre visible, también es de una persona.
  const [usuario, dominio] = direccionDe(remitente).split('@');
  const personal = /^(gmail|googlemail|hotmail|outlook|live|yahoo|icloud|me|proton|protonmail)\./.test(dominio || '');
  const enDireccion = palabras.length > 1 && palabras.length < 5 && palabras.some((p) => p.length > 3 && normalizar(usuario).includes(normalizar(p)) && !normalizar(dominio).includes(normalizar(p)));
  if (visible && (personal || enDireccion)) return [visible].concat(palabras.filter((p) => p.length > 2 && !/^(the|del|los|las|de)$/i.test(p)));
  const esPersona = NOMBRES.some((n) => normalizar(n) === primera) || palabras.slice(1).some((p) => esta(APELLIDOS_FRECUENTES, p));
  return esPersona ? [visible].concat(palabras) : [];
}

/** Lo único que puede salir de Google: asunto y fragmento, ya enmascarados. */
function prepararParaApi(correo, misNombres) {
  const op = { nombres: (misNombres || []).concat(nombreRemitente(correo.de)) };
  const asunto = enmascarar(correo.asunto, op).texto.slice(0, 200);
  const fragmento = enmascarar(String(correo.texto || '').slice(0, 3000), op).texto.replace(/\s+/g, ' ').trim().slice(0, 500);
  const problema = quedanDatos(asunto) || quedanDatos(fragmento);
  return { subject: asunto, snippet: fragmento, problema: problema };
}

/** Hoja privada de la cuenta: configuración, estado y registro. */

const HOJAS = {
  Config: ['Clave', 'Valor', 'Qué hace'],
  Protegidos: ['Dirección o dominio', 'Nota'],
  Categorias: ['Categoría', 'Qué correos van aquí', 'Prioridad', 'Archivar', 'En el resumen', 'Recordar si no respondo', 'Quién decide', 'Activa', 'Id'],
  Reglas: ['Dominio', 'El asunto contiene', 'Categoría', 'Activa (SI/NO)'],
  Sugerencias: ['Qué hacer', 'Categoría', 'Qué correos van aquí', 'Prioridad', 'Archivar', 'Unir con', 'Correos', 'Remitentes de ejemplo', 'Reglas por dominio'],
  Suscripciones: ['Remitente', 'Dirección', 'Últimos 30 días', 'Leídos', 'Último correo', 'Categoría por reglas', 'Darte de baja', 'Ver en Gmail'],
  Postulaciones: ['Empresa', 'Cargo', 'Estado', 'Siguiente paso', 'Enviada', 'Última novedad', 'Entrevista', 'Añadir al calendario', 'Canal',
    'Abrir', 'Notas', 'Estado leído', 'Hilos'],
  Simulacion: ['Fecha', 'Remitente', 'Asunto', 'Categoría', 'Qué haría', 'Origen', 'Motivo', 'Abrir'],
  Registro: ['Fecha', 'Ejecución', 'Hilo', 'Hash', 'Remitente', 'Asunto', 'Categoría', 'Origen', 'Motivo', 'Prioridad',
    'Etiqueta puesta', 'Etiquetas quitadas', 'Archivado', 'Situación', 'Limpieza'],
  Estado: ['Hilo', 'Hash', 'Último mensaje', 'Categoría', 'Situación', 'Reintentar desde'],
  Ejecuciones: ['Ejecución', 'Inicio', 'Fin', 'Modo', 'Revisados', 'Saltados', 'Errores', 'Detalle'],
};

const CONFIG_INICIAL = [
  ['MODO', 'simulacion', 'simulacion o real. Se cambia desde el menú'],
  ['LOTE', '50', 'Hilos por ejecución'],
  ['MIS_NOMBRES', '', 'Tus nombres y apellidos separados por comas; siempre se ocultan'],
  ['INTERESES', '', 'Palabras de los empleos que buscas, separadas por comas. Vacío: todos'],
  ['EXCLUIR', 'practicante, pasante, aprendiz, practicas', 'Alertas de empleo que no entran al resumen'],
  ['RESUMEN_DIARIO', 'SI', 'Envía un resumen a tu propio correo'],
  ['HORA_RESUMEN', '7', 'Hora del resumen, de 0 a 23'],
  ['DIAS_SIN_RESPUESTA', '21', 'Días sin novedades para marcar una postulación como Sin respuesta'],
  ['DIAS_RECORDAR', '2', 'Días para recordarte un proceso que no has respondido'],
  ['USAR_API', 'NO', 'SI para consultar la API lo que las reglas no resuelven'],
  ['API_URL', '', 'Por ejemplo https://tu-servicio.onrender.com'],
  ['CUENTA', '', 'Nombre de esta cuenta en la API'],
  ['ENVIAR_PERSONALES', 'NO', 'NO: los mensajes de personas con Gmail, Hotmail y similares no van a la IA, salvo que hablen de empleo'],
  ['ENVIAR_ENLACE', 'SI', 'SI para que el panel pueda abrir el hilo en Gmail'],
  ['ADJUNTOS_PDF', 'NO', 'SI para leer con OCR de Google el texto de los PDF'],
];

function hoja_(nombre) {
  const libro = SpreadsheetApp.getActive();
  let h = libro.getSheetByName(nombre);
  if (!h) {
    h = libro.insertSheet(nombre);
    h.getRange(1, 1, 1, HOJAS[nombre].length).setValues([HOJAS[nombre]]);
    h.setFrozenRows(1);
    if (nombre === 'Config') agregarFilas_('Config', CONFIG_INICIAL);
    if (nombre === 'Categorias') agregarFilas_('Categorias', CATEGORIAS_BASE.map(filaDeCategoria_));
    try {
      darFormato_(h, nombre);
    } catch (e) {
      console.warn('No se pudo dar formato a ' + nombre + ': ' + e.message); // Sin diseño también funciona.
    }
  } else if (!COLUMNAS_AL_DIA[nombre]) {
    completarColumnas_(h, nombre);
  }
  COLUMNAS_AL_DIA[nombre] = true;
  return h;
}

const COLUMNAS_AL_DIA = {}; // Dura una ejecución.

/** Las hojas de versiones anteriores ganan las columnas nuevas, siempre al final. */
function completarColumnas_(h, nombre) {
  const titulos = HOJAS[nombre];
  const faltan = titulos.length - h.getMaxColumns();
  if (faltan > 0) h.insertColumnsAfter(h.getMaxColumns(), faltan);
  if (h.getRange(1, titulos.length, 1, 1).getValues()[0][0] === '') h.getRange(1, 1, 1, titulos.length).setValues([titulos]);
}

/** Añade las opciones nuevas a una hoja ya creada, sin tocar los valores que tiene. */
function completarConfig_() {
  const hay = leerFilas_('Config').map((f) => String(f[0]).trim());
  const nuevas = CONFIG_INICIAL.filter((c) => !hay.includes(c[0]));
  if (!nuevas.length) return;
  const primera = agregarFilas_('Config', nuevas);
  try {
    const h = hoja_('Config');
    h.getRange(primera - 1, 1, 1, 3).copyTo(h.getRange(primera, 1, nuevas.length, 3), { formatOnly: true });
  } catch (e) {
    console.warn('No se pudo dar formato a las opciones nuevas: ' + e.message);
  }
}

/** Un asunto que empieza por = no debe convertirse en fórmula. */
function celdaSegura_(v) {
  return typeof v === 'string' && /^[=+\-@\t]/.test(v) ? "'" + v : v;
}

function agregarFilas_(nombre, filas) {
  if (!filas.length) return 0;
  const h = hoja_(nombre);
  const primera = h.getLastRow() + 1;
  const faltan = primera + filas.length - 1 - h.getMaxRows();
  if (faltan > 0) h.insertRowsAfter(h.getMaxRows(), faltan + 500);
  h.getRange(primera, 1, filas.length, filas[0].length).setValues(filas.map((f) => f.map(celdaSegura_)));
  return primera;
}

function leerFilas_(nombre) {
  const h = hoja_(nombre);
  const n = h.getLastRow() - 1;
  return n > 0 ? h.getRange(2, 1, n, HOJAS[nombre].length).getValues() : [];
}

function lista_(texto) {
  return String(texto || '').split(',').map((x) => x.trim()).filter(String);
}

function leerConfig_() {
  const categorias = usarCategorias_();
  const v = {};
  CONFIG_INICIAL.forEach((f) => { v[f[0]] = f[1]; });
  leerFilas_('Config').forEach((f) => { if (f[0]) v[String(f[0]).trim()] = String(f[1]).trim(); });
  const si = (k) => normalizar(v[k]) === 'si';
  return {
    problemas: categorias.problemas,
    real: normalizar(v.MODO) === 'real',
    lote: Math.min(Math.max(parseInt(v.LOTE, 10) || 50, 1), 100),
    misNombres: lista_(v.MIS_NOMBRES),
    intereses: lista_(v.INTERESES),
    excluir: lista_(v.EXCLUIR),
    resumen: si('RESUMEN_DIARIO'),
    horaResumen: Math.min(Math.max(parseInt(v.HORA_RESUMEN, 10) || 0, 0), 23),
    diasSinRespuesta: Math.max(parseInt(v.DIAS_SIN_RESPUESTA, 10) || 21, 1),
    diasRecordar: Math.max(parseInt(v.DIAS_RECORDAR, 10) || 2, 1),
    usarApi: si('USAR_API') && !!v.API_URL && !!v.CUENTA,
    apiUrl: v.API_URL.replace(/\/+$/, ''),
    cuenta: v.CUENTA,
    enviarPersonales: si('ENVIAR_PERSONALES'),
    enviarEnlace: si('ENVIAR_ENLACE'),
    pdf: si('ADJUNTOS_PDF'),
    protegidos: leerFilas_('Protegidos').map((f) => String(f[0])).filter(String),
    reglas: leerFilas_('Reglas')
      .filter((f) => normalizar(f[3]) !== 'no' && f[2])
      .map((f, i) => ({ id: 'hoja-' + (i + 2), domain: String(f[0]), subject_contains: String(f[1]), category: idDeCategoria_(f[2]) })),
  };
}

function cambiarConfig_(clave, valor) {
  const i = leerFilas_('Config').findIndex((f) => String(f[0]).trim() === clave);
  if (i < 0) agregarFilas_('Config', [[clave, valor, '']]);
  else hoja_('Config').getRange(i + 2, 2, 1, 1).setValues([[valor]]);
}

/** Estado por hilo: {id: {fila, hash, fecha, categoria, situacion, reintentar}} */
function leerEstado_() {
  const e = {};
  leerFilas_('Estado').forEach((f, i) => {
    e[f[0]] = { fila: i + 2, hash: f[1], fecha: Number(f[2]), categoria: f[3], situacion: f[4], reintentar: Number(f[5]) || 0 };
  });
  return e;
}

function guardarEstado_(estado, cambios) {
  const nuevas = [];
  cambios.forEach((c) => {
    const fila = [c.id, c.hash || '', c.fecha, c.categoria, c.situacion, c.reintentar || ''];
    const previo = estado[c.id];
    if (previo) hoja_('Estado').getRange(previo.fila, 1, 1, 6).setValues([fila]);
    else nuevas.push(fila);
  });
  const primera = agregarFilas_('Estado', nuevas);
  cambios.forEach((c) => {
    const i = nuevas.findIndex((f) => f[0] === c.id);
    estado[c.id] = Object.assign({}, c, { fila: i >= 0 ? primera + i : estado[c.id].fila });
  });
}

/**
 * Categorías de esta cuenta. La pestaña Categorias manda: aquí se lee, se
 * corrige lo que rompería un control de seguridad y se avisa a la API.
 */

const PRIORIDADES = { alta: 'Alta', media: 'Media', baja: 'Baja' };
const ARCHIVAR = { nunca: 'Nunca', ya: 'Al llegar', 3: 'A los 3 días', 7: 'A los 7 días', 15: 'A los 15 días', 30: 'A los 30 días' };
const RESUMEN = { lista: 'Lista', cantidad: 'Solo cantidad', no: 'No' };
const DECIDE = { ia: 'Reglas e IA', reglas: 'Solo reglas' };
const FIJAS = ['seguridad_cuentas', 'salud', 'por_revisar']; // No se quitan ni archivan.
const MAX_CATEGORIAS = 40;

const claveDe_ = (opciones, texto, defecto) => {
  const t = normalizar(texto);
  return Object.keys(opciones).find((k) => normalizar(opciones[k]) === t) || defecto;
};

function filaDeCategoria_(c) {
  const resumen = c.resumen || (c.prioridad === 'alta' ? 'lista' : 'cantidad');
  return [c.nombre, c.descripcion, PRIORIDADES[c.prioridad], ARCHIVAR[c.archivar ? c.dias || 'ya' : 'nunca'], RESUMEN[resumen],
    c.recordar ? 'SI' : 'NO', c.solo_reglas ? DECIDE.reglas : DECIDE.ia, c.activa === false ? 'NO' : 'SI', c.id];
}

/** Sirve como etiqueta de Gmail: “/” crearía otra etiqueta dentro y la coma separa listas en el Registro. */
function limpiarNombre_(texto) {
  return String(texto || '').replace(/[/,\r\n\t]+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 60).trim();
}

function crearId_(nombre, usados) {
  const base = normalizar(nombre).replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 34).replace(/_+$/, '');
  const raiz = base.length > 1 && base !== 'no_se' ? base : 'categoria';
  let id = raiz;
  for (let n = 2; usados.includes(id); n++) id = raiz + '_' + n;
  return id;
}

/** De las filas de la hoja a categorías válidas. No escribe nada. */
function interpretarCategorias_(filas) {
  const lista = [];
  const problemas = [];
  const ids = filas.map((f) => String(f[8] || '').trim()).filter(String);
  const vistos = {};
  filas.forEach((f, i) => {
    const nombre = limpiarNombre_(f[0]);
    if (!nombre) return;
    let id = String(f[8] || '').trim();
    if (!/^[a-z0-9_]{2,40}$/.test(id) || lista.some((c) => c.id === id)) {
      id = crearId_(nombre, ids);
      ids.push(id);
    }
    if (vistos[normalizar(nombre)]) {
      problemas.push('“' + nombre + '” está repetida; se usa solo la primera');
      return;
    }
    if (lista.length >= MAX_CATEGORIAS) {
      if (lista.length === MAX_CATEGORIAS && !problemas.some((p) => p.startsWith('Hay más'))) problemas.push('Hay más de ' + MAX_CATEGORIAS + '; sobran las últimas');
      return;
    }
    vistos[normalizar(nombre)] = true;
    const fija = FIJAS.includes(id);
    const archivar = fija ? 'nunca' : claveDe_(ARCHIVAR, f[3], 'nunca');
    const prioridad = claveDe_(PRIORIDADES, f[2], 'media');
    lista.push({
      id: id, nombre: nombre, descripcion: String(f[1] || '').replace(/\s+/g, ' ').trim().slice(0, 300), prioridad: prioridad,
      archivar: archivar !== 'nunca', dias: Number(archivar) || 0,
      resumen: claveDe_(RESUMEN, f[4], prioridad === 'alta' ? 'lista' : 'cantidad'), recordar: normalizar(f[5]) === 'si',
      solo_reglas: id === 'por_revisar' ? false : fija || claveDe_(DECIDE, f[6], 'ia') === 'reglas',
      activa: fija || normalizar(f[7]) !== 'no', fila: i + 2,
    });
  });
  FIJAS.filter((id) => !lista.some((c) => c.id === id)).forEach((id) => {
    const base = Object.assign({ dias: 0, activa: true, nueva: true }, CATEGORIAS_BASE.find((c) => c.id === id));
    // Si alguien llamó igual a otra categoría, la fija se distingue.
    if (vistos[normalizar(base.nombre)]) base.nombre += ' (Tamiz)';
    lista.push(Object.assign({ resumen: 'lista', recordar: false }, base));
  });
  return { lista: lista, problemas: problemas };
}

/** Carga las categorías de la hoja en CATEGORIAS y completa los identificadores que falten. */
function usarCategorias_() {
  const filas = leerFilas_('Categorias');
  const r = interpretarCategorias_(filas);
  r.lista.filter((c) => c.fila && String(filas[c.fila - 2][8]).trim() !== c.id)
    .forEach((c) => hoja_('Categorias').getRange(c.fila, 9, 1, 1).setValues([[c.id]]));
  agregarFilas_('Categorias', r.lista.filter((c) => c.nueva).map(filaDeCategoria_));
  CATEGORIAS = r.lista;
  return r;
}

/** Acepta el nombre que se ve en la hoja, uno anterior o el identificador. */
function idDeCategoria_(texto) {
  const t = normalizar(texto);
  const c = CATEGORIAS.find((x) => x.id === String(texto).trim()) || CATEGORIAS.find((x) => normalizar(x.nombre) === t);
  return c ? c.id : etiquetasUsadas_()[String(texto).trim()] || String(texto).trim();
}

function versionCategorias_() {
  const texto = JSON.stringify(CATEGORIAS.map((c) => [c.id, c.nombre, c.descripcion, c.prioridad, c.archivar, c.solo_reglas, c.activa !== false]));
  return hmac_(texto, 'version').slice(0, 32);
}

/** La API solo recibe las categorías cuando son distintas de las que ya tiene. */
function enviarCategorias_(cfg, versionApi) {
  const version = versionCategorias_();
  if (versionApi === version) return false;
  llamarApi_(cfg, 'PUT', '/v1/categories', {
    version: version,
    categories: CATEGORIAS.map((c) => ({
      id: c.id, nombre: c.nombre, descripcion: c.descripcion, archivar: c.archivar, prioridad: c.prioridad,
      solo_reglas: c.solo_reglas, activa: c.activa !== false,
    })),
  });
  return true;
}

/** Nombres de etiqueta que Tamiz ha usado y a qué categoría pertenecen: {nombre: id}. */
function etiquetasUsadas_() {
  return JSON.parse(PropertiesService.getScriptProperties().getProperty('ETIQUETAS') || '{}');
}

/** Si la categoría cambió de nombre, el nombre que tiene ahora. */
function nombreActual_(nombre) {
  if (CATEGORIAS.some((c) => c.nombre === nombre)) return nombre;
  const c = categoriaPorId(etiquetasUsadas_()[nombre]);
  return c ? c.nombre : nombre;
}

/** Pone al día lo que depende de las categorías: listas desplegables, colores y nombres usados. */
function alCambiarCategorias_() {
  const props = PropertiesService.getScriptProperties();
  const huella = hmac_(JSON.stringify(CATEGORIAS.map((c) => [c.id, c.nombre, c.prioridad, c.activa])), 'version').slice(0, 16);
  if (props.getProperty('CATEGORIAS_VISTAS') === huella) return;
  const usadas = etiquetasUsadas_();
  CATEGORIAS.forEach((c) => { usadas[c.nombre] = c.id; });
  props.setProperty('ETIQUETAS', JSON.stringify(usadas));
  try {
    ponerListas_();
  } catch (e) {
    console.warn('No se pudieron actualizar las listas: ' + e.message);
  }
  props.setProperty('CATEGORIAS_VISTAS', huella);
}

/** Trabajo de fondo en modo real: mover etiquetas renombradas y archivar lo que ya cumplió su plazo. */
function mantenerCategorias_(ctx) {
  const props = PropertiesService.getScriptProperties();
  try {
    moverEtiquetas_(ctx);
    const hoy = new Date().toDateString();
    if (props.getProperty('DIA_ARCHIVO') !== hoy && archivarVencidos_(ctx)) props.setProperty('DIA_ARCHIVO', hoy);
  } catch (e) {
    ctx.errores.push('Categorias: ' + String(e && e.message || e));
  }
}

/** Al renombrar una categoría, los correos que ya tenían la etiqueta anterior pasan a la nueva. */
function moverEtiquetas_(ctx) {
  const usadas = etiquetasUsadas_();
  Object.keys(usadas).filter((n) => !CATEGORIAS.some((c) => c.nombre === n) && categoriaPorId(usadas[n])).forEach((viejo) => {
    const etiqueta = GmailApp.getUserLabelByName(PREFIJO + viejo);
    if (!etiqueta) return;
    const nueva = etiqueta_(categoriaPorId(usadas[viejo]).nombre, ctx.etiquetas);
    while (hayTiempo_(ctx)) {
      const hilos = etiqueta.getThreads(0, 100);
      if (!hilos.length) return;
      nueva.addToThreads(hilos);
      etiqueta.removeFromThreads(hilos);
    }
  });
}

const MARGEN_ARCHIVO = 15; // Días que se sigue intentando después del plazo.

/** Archiva lo que ya pasó sus días en la bandeja. Queda en el Registro y se puede deshacer. */
function archivarVencidos_(ctx) {
  if (!CATEGORIAS.some((c) => c.dias && c.activa !== false)) return true;
  const dia = 24 * 60 * 60 * 1000;
  const vistos = {};
  const listos = [];
  const filas = leerFilas_('Registro');
  for (let i = filas.length - 1; i >= 0; i--) {
    const f = filas[i];
    if (vistos[f[2]]) continue;
    vistos[f[2]] = true;
    const c = categoriaActiva(f[6]);
    const e = ctx.estado[f[2]];
    if (!c || !c.archivar || !c.dias || f[12] === 'SI' || f[13] !== 'aplicada' || !e || e.situacion !== 'lista') continue;
    const edad = (Date.now() - new Date(f[0]).getTime()) / dia;
    if (edad < c.dias || edad > c.dias + MARGEN_ARCHIVO) continue;
    if (!hayTiempo_(ctx) || listos.length >= 200) break;
    const hilo = GmailApp.getThreadById(f[2]);
    // Con un mensaje nuevo, el plazo empieza otra vez.
    if (!hilo || !hilo.isInInbox() || hilo.getLastMessageDate().getTime() > e.fecha) continue;
    const correo = leerHilo_(hilo, ctx.cfg);
    if (!correo || haySenalFuerte(correo) || !debeArchivar(c.id, correo, ctx.cfg.protegidos)) continue;
    listos.push({ hilo: hilo, correo: correo, desdeApi: true, decision: { category: c.id, source: 'regla', reason: 'Cumplió ' + c.dias + ' días en la bandeja', vencido: true } });
  }
  aplicarDecisiones_(listos, ctx);
  return hayTiempo_(ctx) && listos.length < 200;
}

/** Categorías conocidas que esta cuenta no usa: apagadas en la hoja o de otros perfiles. */
function categoriasSinUsar_() {
  return CATEGORIAS.filter((c) => c.activa === false)
    .concat(CATEGORIAS_BASE.concat(CATEGORIAS_EXTRA).filter((c) => !categoriaPorId(c.id) && !CATEGORIAS.some((x) => normalizar(x.nombre) === normalizar(c.nombre))));
}

function comprobarCategorias() {
  const cfg = leerConfig_();
  alCambiarCategorias_();
  let api = 'Se usarán desde la próxima ejecución.';
  if (cfg.usarApi) {
    try {
      const s = llamarApi_(cfg, 'GET', '/v1/sync');
      enviarCategorias_(cfg, s.categories_version);
      api = 'La IA ya las tiene.';
    } catch (e) {
      api = 'No se pudieron enviar a la IA todavía: ' + e.message + ' Se reintenta en la próxima ejecución.';
    }
  }
  const activas = CATEGORIAS.filter((c) => c.activa !== false);
  avisar_(activas.length + ' categorías activas, de mayor a menor prioridad:\n' + porPrioridad_(activas).map((c) =>
    '• ' + c.nombre + ' (' + PRIORIDADES[c.prioridad].toLowerCase() + '): ' + (c.archivar ? c.dias ? 'archiva a los ' + c.dias + ' días' : 'archiva al llegar' : 'se queda en la bandeja')).join('\n') +
    (cfg.problemas.length ? '\n\nRevisa esto:\n' + cfg.problemas.join('\n') : '') + '\n\n' + api);
}

function porPrioridad_(lista) {
  const orden = Object.keys(PRIORIDADES);
  return lista.map((c, i) => [c, i]).sort((a, b) => orden.indexOf(a[0].prioridad) - orden.indexOf(b[0].prioridad) || a[1] - b[1]).map((x) => x[0]);
}

/** Activa las categorías de un perfil. Las demás se desactivan, no se borran. */
function ponerPerfil_(clave) {
  const quiere = PERFILES[clave].categorias.concat(FIJAS);
  const todas = CATEGORIAS_BASE.concat(CATEGORIAS_EXTRA);
  usarCategorias_();
  CATEGORIAS.filter((c) => !c.nueva).forEach((c) => {
    hoja_('Categorias').getRange(c.fila, 8, 1, 1).setValues([[quiere.includes(c.id) ? 'SI' : 'NO']]);
  });
  const faltan = quiere.filter((id) => !CATEGORIAS.some((c) => c.id === id)).map((id) => todas.find((c) => c.id === id));
  agregarFilas_('Categorias', faltan.map(filaDeCategoria_));
  usarCategorias_();
  alCambiarCategorias_();
}

/** Devuelve la clave elegida o '' si se canceló. */
function preguntarPerfil_() {
  const ui = SpreadsheetApp.getUi();
  const claves = Object.keys(PERFILES);
  const r = ui.prompt('¿Para qué usas este correo?',
    claves.map((k, i) => (i + 1) + '. ' + PERFILES[k].nombre).join('\n') +
    '\n\nEscribe un número. Define las categorías iniciales y puedes cambiarlas cuando quieras en la pestaña Categorias.', ui.ButtonSet.OK_CANCEL);
  return r.getSelectedButton() === ui.Button.OK ? claves[Number(String(r.getResponseText()).trim()) - 1] || '' : '';
}

function elegirPerfil() {
  const clave = preguntarPerfil_();
  if (!clave) return avisar_('No cambió nada. Escribe el número de un perfil.');
  if (!confirmar_('Se activan las categorías de “' + PERFILES[clave].nombre + '”. Las que no están en ese perfil se desactivan, pero no se borran. ¿Continuar?')) return;
  ponerPerfil_(clave);
  comprobarCategorias();
}

/** Diseño de las pestañas. Solo se aplica al crearlas: no pisa lo que cambies después. */

const COLOR = {
  marino: '#16314d', franja: '#f0f4f7', linea: '#d7dfe4', gris: '#54626e', editable: '#0033cc',
  verde: ['#d8f2dd', '#00660f'], ambar: ['#fff0cc', '#724c00'], rojo: ['#f9dddb', '#b2261e'],
};

const FORMATO = {
  Config: { pestana: '#16314d', anchos: [160, 300, 460] },
  Categorias: { pestana: '#00b893', anchos: [200, 420, 100, 130, 130, 170, 130, 80, 160], ocultas: [9, 1] },
  Sugerencias: { pestana: '#7a5cc4', anchos: [120, 210, 380, 100, 130, 180, 90, 320, 260] },
  Suscripciones: { pestana: '#7a5cc4', anchos: [220, 280, 130, 90, 130, 190, 330, 330], fechas: [5], recortar: true },
  Protegidos: { pestana: '#00b893', anchos: [300, 300] },
  Reglas: { pestana: '#00b893', anchos: [230, 230, 230, 130] },
  Postulaciones: { pestana: '#00b893', anchos: [190, 220, 120, 260, 110, 120, 140, 150, 160, 110, 260, 110, 160], fechas: [7], dias: [5, 6], recortar: true, ocultas: [12, 2] },
  Simulacion: { pestana: '#f1a600', anchos: [130, 260, 330, 180, 180, 100, 330, 100], fechas: [1], recortar: true },
  Registro: { pestana: '#247cdf', anchos: [150, 150, 150, 150, 260, 260, 150, 150, 300, 150, 150, 150, 150, 150, 150], fechas: [1], recortar: true },
  Estado: { pestana: '#99a5b2', anchos: [160, 160, 160, 160, 160, 160], recortar: true },
  Ejecuciones: { pestana: '#99a5b2', anchos: [140, 140, 140, 140, 100, 100, 100, 400], fechas: [2, 3], recortar: true },
};

function darFormato_(h, nombre) {
  const f = FORMATO[nombre];
  const columnas = f.anchos.length;
  if (h.getMaxColumns() > columnas) h.deleteColumns(columnas + 1, h.getMaxColumns() - columnas);
  const filas = nombre === 'Config' ? CONFIG_INICIAL.length + 1 : h.getMaxRows();
  const cuerpo = (columna, n) => h.getRange(2, columna, filas - 1, n || 1);

  h.setTabColor(f.pestana);
  h.setHiddenGridlines(true);
  f.anchos.forEach((ancho, i) => h.setColumnWidth(i + 1, ancho));
  const todo = h.getRange(1, 1, filas, columnas);
  todo.setFontFamily('Arial').setFontSize(10).setVerticalAlignment('middle');
  todo.applyRowBanding().setHeaderRowColor(COLOR.marino).setFirstRowColor('#ffffff').setSecondRowColor(COLOR.franja);
  h.getRange(1, 1, 1, columnas).setFontSize(11).setFontWeight('bold').setFontColor('#ffffff');
  if (f.recortar) todo.setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  (f.fechas || []).forEach((c) => cuerpo(c).setNumberFormat('dd/mm/yyyy hh:mm').setHorizontalAlignment('left'));

  (f.dias || []).forEach((c) => cuerpo(c).setNumberFormat('dd/mm/yyyy').setHorizontalAlignment('left'));
  if (f.ocultas) h.hideColumns(f.ocultas[0], f.ocultas[1]);

  const lista = ponerLista_;
  const resaltar = resaltar_;
  const nueva = () => SpreadsheetApp.newConditionalFormatRule();

  if (nombre === 'Config') {
    todo.setWrap(true);
    cuerpo(1).setFontWeight('bold').setFontColor(COLOR.marino);
    cuerpo(2).setFontColor(COLOR.editable).setHorizontalAlignment('left');
    cuerpo(3).setFontColor(COLOR.gris);
    cuerpo(1, 3).setBorder(null, null, true, null, null, true, COLOR.linea, SpreadsheetApp.BorderStyle.SOLID);
    CONFIG_INICIAL.forEach((c, i) => {
      if (c[0] === 'MODO') lista(h.getRange(i + 2, 2, 1, 1), ['simulacion', 'real']);
      else if (c[1] === 'SI' || c[1] === 'NO') lista(h.getRange(i + 2, 2, 1, 1), ['SI', 'NO']);
    });
    const modo = h.getRange(2, 2, 1, 1);
    h.setConditionalFormatRules([
      resaltar(nueva().whenTextEqualTo('simulacion'), modo, COLOR.ambar), resaltar(nueva().whenTextEqualTo('real'), modo, COLOR.verde)]);
  } else if (nombre === 'Reglas') {
    lista(cuerpo(3), nombresActivos_());
    lista(cuerpo(4), ['SI', 'NO']);
  } else if (nombre === 'Categorias') {
    cuerpo(2).setWrap(true).setFontColor(COLOR.gris);
    cuerpo(1).setFontWeight('bold').setFontColor(COLOR.marino);
    [[3, PRIORIDADES], [5, RESUMEN], [7, DECIDE]].forEach((x) => lista(cuerpo(x[0]), Object.values(x[1])));
    lista(cuerpo(4), opcionesArchivar_());
    [6, 8].forEach((c) => lista(cuerpo(c), ['SI', 'NO']));
    h.setConditionalFormatRules([
      resaltar(nueva().whenTextEqualTo(PRIORIDADES.alta), cuerpo(3), COLOR.verde), resaltar(nueva().whenTextEqualTo(PRIORIDADES.media), cuerpo(3), COLOR.ambar)]);
  } else if (nombre === 'Sugerencias') {
    [3, 8, 9].forEach((c) => cuerpo(c).setWrap(true).setFontColor(COLOR.gris));
    cuerpo(2).setFontWeight('bold').setFontColor(COLOR.marino);
    lista(cuerpo(1), ['Agregar', 'Unir', 'Solo reglas', 'Descartar', 'Aplicada', 'Ya la tienes']);
    lista(cuerpo(4), Object.values(PRIORIDADES));
    lista(cuerpo(5), opcionesArchivar_());
    lista(cuerpo(6), nombresActivos_());
    h.setConditionalFormatRules([
      resaltar(nueva().whenTextEqualTo('Agregar'), cuerpo(1), COLOR.verde), resaltar(nueva().whenTextEqualTo('Unir'), cuerpo(1), COLOR.ambar)]);
  } else if (nombre === 'Suscripciones') {
    cuerpo(4).setNumberFormat('0%');
  } else if (nombre === 'Postulaciones') {
    lista(cuerpo(3), ESTADOS);
    const estado = (texto, color) => resaltar(nueva().whenTextEqualTo(texto), cuerpo(3), color);
    h.setConditionalFormatRules([
      estado('Entrevista', COLOR.verde), estado('Oferta', COLOR.verde), estado('Prueba', COLOR.ambar), estado('En proceso', COLOR.ambar),
      estado('Rechazada', COLOR.rojo)]);
  } else if (nombre === 'Simulacion') {
    colorearSimulacion_(h);
  } else if (nombre === 'Ejecuciones') {
    h.setConditionalFormatRules([resaltar(nueva().whenNumberGreaterThan(0), cuerpo(7), COLOR.rojo)]);
  }
}

function ponerLista_(rango, valores) {
  rango.setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(valores, true).setAllowInvalid(false).build());
}

function resaltar_(regla, rango, color) {
  return regla.setBackground(color[0]).setFontColor(color[1]).setBold(true).setRanges([rango]).build();
}

function nombresActivos_() {
  return CATEGORIAS.filter((c) => c.activa !== false).map((c) => c.nombre);
}

/** JavaScript pone primero las claves numéricas: aquí van en el orden que se lee mejor. */
function opcionesArchivar_() {
  return [ARCHIVAR.nunca, ARCHIVAR.ya].concat(Object.keys(ARCHIVAR).filter(Number).map((d) => ARCHIVAR[d]));
}

/** Verde para lo de prioridad alta y ámbar para lo dudoso. */
function colorearSimulacion_(h) {
  const columna = h.getRange(2, 4, h.getMaxRows() - 1, 1);
  const regla = (c, color) => resaltar_(SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(c.nombre), columna, color);
  h.setConditionalFormatRules(CATEGORIAS.filter((c) => c.activa !== false && c.prioridad === 'alta').map((c) => regla(c, COLOR.verde))
    .concat([regla(categoriaPorId('por_revisar'), COLOR.ambar)]));
}

/** Las listas de otras pestañas ofrecen siempre las categorías actuales. */
function ponerListas_() {
  const reglas = hoja_('Reglas');
  const filas = leerFilas_('Reglas');
  filas.forEach((f, i) => {
    const c = categoriaPorId(idDeCategoria_(f[2]));
    if (f[2] && c && f[2] !== c.nombre) reglas.getRange(i + 2, 3, 1, 1).setValues([[c.nombre]]);
  });
  ponerLista_(reglas.getRange(2, 3, reglas.getMaxRows() - 1, 1), nombresActivos_());
  const sugerencias = hoja_('Sugerencias');
  ponerLista_(sugerencias.getRange(2, 6, sugerencias.getMaxRows() - 1, 1), nombresActivos_());
  colorearSimulacion_(hoja_('Simulacion'));
}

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

/** Cliente de la API. Cada petición va firmada con la clave de esta cuenta. */

function hex_(bytes) {
  return bytes.map((b) => ('0' + (b & 0xff).toString(16)).slice(-2)).join('');
}

function claveApi_() {
  const k = PropertiesService.getScriptProperties().getProperty('API_CLAVE');
  if (!k) throw new Error('Falta la clave de la API. Usa el menú Tamiz > Conectar con el servicio.');
  return k;
}

function hmac_(texto, clave) {
  return hex_(Utilities.computeHmacSha256Signature(texto, clave, Utilities.Charset.UTF_8));
}

/** Seudónimo estable del hilo; con otra clave da otro valor. */
function hashHilo_(id) {
  return hmac_('hilo:' + id, claveApi_()).slice(0, 40);
}

/** limite: hora a partir de la cual ya no se reintenta. */
function llamarApi_(cfg, metodo, ruta, datos, limite) {
  const cuerpo = datos === undefined ? '' : JSON.stringify(datos);
  let ultimo = '';
  // Render tarda cerca de un minuto en despertar: por eso hay reintentos.
  for (let intento = 0; intento < 3; intento++) {
    if (intento && limite && Date.now() + intento * 15000 > limite) break;
    if (intento) Utilities.sleep(intento * 15000);
    const ts = String(Math.floor(Date.now() / 1000));
    let r;
    try {
      r = UrlFetchApp.fetch(cfg.apiUrl + ruta, {
        method: metodo.toLowerCase(),
        contentType: 'application/json',
        payload: cuerpo || undefined,
        muteHttpExceptions: true,
        followRedirects: false,
        headers: {
          'X-Tamiz-Account': cfg.cuenta,
          'X-Tamiz-Timestamp': ts,
          'X-Tamiz-Signature': hmac_([ts, metodo, ruta, cuerpo].join('\n'), claveApi_()),
        },
      });
    } catch (e) {
      ultimo = 'sin conexión';
      continue;
    }
    const codigo = r.getResponseCode();
    if (codigo >= 200 && codigo < 300) {
      try {
        return JSON.parse(r.getContentText());
      } catch (e) {
        ultimo = 'respuesta que no es JSON';
        continue;
      }
    }
    ultimo = 'código ' + codigo;
    if (codigo < 500 && codigo !== 429) break;
  }
  if (ultimo === 'código 401') {
    const error = new Error('El servicio rechazó la clave o el nombre de la cuenta (código 401).');
    error.claveRechazada = true;
    throw error;
  }
  throw new Error('La API no respondió bien (' + ultimo + ')');
}

/**
 * Seguimiento de postulaciones en la hoja privada. La empresa, el cargo y las
 * fechas se leen aquí y no salen de Google: la API solo recibe cuántas hay en cada estado.
 */

const ESTADOS = ['Enviada', 'En proceso', 'Prueba', 'Entrevista', 'Oferta', 'Rechazada', 'Sin respuesta', 'Cerrada'];
const ESTADO_DE_ETAPA = { enviada: 'Enviada', en_proceso: 'En proceso', prueba: 'Prueba', entrevista: 'Entrevista', oferta: 'Oferta', rechazo: 'Rechazada' };
const SIN_EMPRESA = '(por completar)';
const FINALES = ['Rechazada', 'Cerrada'];
// Posición de cada columna en HOJAS.Postulaciones.
const P = { empresa: 0, cargo: 1, estado: 2, paso: 3, enviada: 4, novedad: 5, entrevista: 6, agenda: 7, canal: 8, abrir: 9, notas: 10, leido: 11, hilos: 12 };

// Portales y programas de selección: el dominio no es el de la empresa.
const INTERMEDIARIOS = PORTALES_EMPLEO.concat(['greenhouse.io', 'lever.co', 'myworkday.com', 'workday.com', 'ashbyhq.com', 'teamtailor-mail.com',
  'smartrecruiters.com', 'workable.com', 'bamboohr.com', 'icims.com', 'breezy.hr', 'hackerrankforwork.com', 'hackerrank.com', 'codility.com', 'calendly.com',
  'google.com', 'zoom.us', 'microsoft.com', 'glassdoor.com', 'gmail.com', 'outlook.com', 'hotmail.com', 'yahoo.com', 'icloud.com']);
const PALABRAS_GENERICAS = /^(talento|humano|humana|seleccion|gestion|recursos|humanos|rrhh|rh|hr|people|ops|reclutamiento|recruiting|careers|equipo|oficina|de|jobs|empleo|empleos|trabajo|no|reply|team|referidos|notificaciones|contratacion)$/;

const EMP_ = "[\\p{Lu}\\d][\\p{L}\\d&'’-]*(?:\\.[\\p{L}\\d]+)*(?:[ \\t]+(?:(?:de|del|la|los|las|y|&)[ \\t]+)?[\\p{Lu}\\d][\\p{L}\\d&'’-]*(?:\\.[\\p{L}\\d]+)*){0,4}";
const FIN_EMP_ = '(?![\\p{L}\\d]|[ \\t]+[\\p{Lu}]|[ \\t]+(?:at|en) )';
const FIN_ROL_ = '(?=[ \\t]+(?:en|at|con|del|de la|se|fue|para|por|role|position|challenge|requested|urgente)(?![\\p{L}])|[.,;:!?¿¡·|)\\n](?![\\p{Lu}]{2})|[ \\t]+[-·]|$)';
const ROL_ = "([\\p{Lu}.][\\p{L}\\d.+#/&' -]{1,60}?)" + FIN_ROL_;
const u_ = (t) => new RegExp(t, 'u');

// De lo más claro a lo más general: vale el primero que encaje.
const LEER_EMPRESA = [
  '[Ll]a empresa (' + EMP_ + ')',
  '(?:solicitud|postulación|candidatura|hoja de vida|CV) (?:se envió |fue enviada )?a (' + EMP_ + ')' + FIN_EMP_,
  '(?:application|application was sent|submitted|applying|apply|elementos) (?:to|a) (' + EMP_ + ')' + FIN_EMP_,
  '(?:reclutador|reclutadora|equipo técnico|parte|equipo|líder|bolsa de empleo) de (?:la )?(' + EMP_ + ')',
  '(?:mensaje de|Prueba para|conversación inicial) (' + EMP_ + ')',
  '^[^\\n]* [-–] (' + EMP_ + ')\\s*(?:\\n|$)',
  '^(' + EMP_ + ') [-–] ',
  '(' + EMP_ + ') (?:te (?:asignó|escribió|espera|invitó)|preseleccionó|programó|invited you|comparte|quiere (?:entrevistarte|conocerte|contactarte)|ha finalizado|revisó tu)',
  '(?:cargo|vacante|proceso|puesto|rol|solicitud|contratación|entrevista|equipo|postularte|unas|unirte|interés|esperamos|necesitas|trabajar)[^.\\n]{0,70}? (?:en|a|con) (' + EMP_ + ')' + FIN_EMP_,
  '(?:^|[ .\\n])[Ee]n (' + EMP_ + ') (?:busca|necesita|tenemos|queremos|estamos|quieren)',
  '[ \\n](?:at|from|en|para|with) (' + EMP_ + ')' + FIN_EMP_,
];

const LEER_CARGO = [
  '(?:[Cc]argo|[Rr]ol|[Pp]uesto|[Vv]acante|[Pp]rueba técnica)(?: (?:de|para|como))?:? ' + ROL_,
  '(?:[Tt]e (?:has )?postula(?:ste|do) a(?: la oferta)?|[Pp]ostulación a|[Ss]olicitud para|[Ss]olicitud enviada:|[Aa]plicaste al?|escribió sobre|contactarte por|[Cc]itación a entrevista|[Cc]arta oferta|[Ii]nvitación(?: a entrevista)?:(?: Entrevista)?) ' + ROL_,
  '(?:position of|application for|[Aa]pplication:|applying (?:to|for)|interest in the|for the|to attend the|hiring team for|availability for) ' + ROL_,
  '(?:un[ao]?|como|empleo|(?:candidatura|perfil|programación|presente|contactarte|selección|candidatos|inscripción|envié|propuesta) para|(?:proceso|técnico|entrevista) de|se ajusta a|proceso) ' + ROL_,
  '[ \\n](?:para|for) ' + ROL_ + '(?=[ \\t]+(?:en|at) )',
  '\\n' + ROL_ + '(?=[ \\t]+(?:en|at|de) |[ \\t]+·)',
];

const MESES = { ene: 0, feb: 1, mar: 2, abr: 3, may: 4, jun: 5, jul: 6, ago: 7, sep: 8, set: 8, oct: 9, nov: 10, dic: 11, jan: 0, apr: 3, aug: 7, dec: 11 };

function primeraCoincidencia_(patrones, texto, valida) {
  for (const p of patrones) {
    const m = texto.match(u_(p));
    const v = m && m[1].trim().replace(/[ .,;:-]+$/, '');
    if (v && valida(v)) return v;
  }
  return '';
}

/** Empresa según el texto; si no la dice, según quién escribe. */
function leerEmpresa_(correo, texto, cargo) {
  const generica = (t) => normalizar(t).split(' ').every((x) => PALABRAS_GENERICAS.test(x));
  // Lugares y palabras sueltas que también empiezan por mayúscula.
  const portal = /^(linkedin|computrabajo|magneto|elempleo|indeed|google|gmail|zoom|teams)\b/;
  const valida = (v) => v.length > 1 && !(cargo && normalizar(cargo).startsWith(normalizar(v))) && !generica(v) && !portal.test(normalizar(v)) && !/^(tu|el|la|un|una|the|our|this|hola|colombia|bogota|medellin|cali|barranquilla|cartagena|google meet|zoom|teams|enero|lunes|martes)$/.test(normalizar(v));
  const leida = primeraCoincidencia_(LEER_EMPRESA, texto, valida);
  if (leida) return leida;
  const dominio = correo.dominio || dominioDe(correo.de);
  if (INTERMEDIARIOS.some((d) => coincideDominio(dominio, d))) return '';
  const visible = String(correo.de || '').replace(/<[^<>]*>\s*$/, '').replace(/["']/g, '').trim();
  const util = visible.split(/\s+/).filter((x) => !PALABRAS_GENERICAS.test(normalizar(x))).join(' ');
  if (util && util !== visible && valida(util)) return util;
  const base = dominio.split('.')[0];
  return base ? base.charAt(0).toUpperCase() + base.slice(1) : '';
}

/** Quita lo citado de mensajes anteriores: contaría una etapa que ya pasó. */
function sinCitas_(texto) {
  return String(texto || '').split(/\n\s*(?:>|El .{5,120} escribi[oó]:|On .{5,120} wrote:|-{3,} ?(?:Mensaje original|Original Message))/)[0].slice(0, 3000);
}

/** Manda el mensaje; el asunto de una conversación puede ser de una etapa anterior. */
function leerEtapa(correo) {
  const cuerpo = sinCitas_(correo.texto);
  const delCuerpo = etapaDe_(normalizar(cuerpo));
  return delCuerpo === 'en_proceso' ? etapaDe_(normalizar(correo.asunto + ' . ' + cuerpo)) : delCuerpo;
}

function etapaDe_(t) {
  if (/no (continuar|seguir|avanzar)\w*( adelante)? (con|en) (tu|su|el|la)|no (ha|has|fue|fuiste)( sido)? seleccionad|decidio no continuar|otros? candidatos?|otro perfil|other candidates|not (be )?moving forward|cubierto la vacante/.test(t)) return 'rechazo';
  if (/carta (de )?oferta|ofrecerte (el|un) (cargo|puesto|empleo)|offer letter|(pleased|excited|happy) to offer|offer you the|propuesta economica|bienvenid\w al equipo/.test(t)) return 'oferta';
  if (/prueba (tecnica|psicotecnica|practica|de programacion)|pruebas? por presentar|(coding|technical) (assessment|challenge|test)|(take|attend|complete) (a|the|this) (\w+ )?(test|challenge|assessment)|caso practico|reto tecnico|test link/.test(t)) return 'prueba';
  if (/\bentrevist\w*|\binterview\b|quiere conocerte|te invit\w+ a una reunion/.test(t)) return 'entrevista';
  return 'en_proceso';
}

/** Fecha y hora escritas en el mensaje. Sin hora clara no propone nada. */
function leerCita(texto, recibido) {
  const t = normalizar(texto);
  const m = t.match(/\b(\d{1,2}) (?:de )?(ene|feb|mar|abr|may|jun|jul|ago|sep|set|oct|nov|dic|jan|apr|aug|dec)[a-z]*\.?(?: (?:de |del )?(\d{4}))?(.{0,40})/);
  if (!m) return null;
  const h = m[4].match(/(?:^|[^\d])(\d{1,2})(?::(\d{2}))? ?(a\.? ?m|p\.? ?m)?(?![\d%])/);
  if (!h || !(h[2] || h[3])) return null;
  let hora = Number(h[1]);
  if (h[3] && h[3][0] === 'p' && hora < 12) hora += 12;
  if (h[3] && h[3][0] === 'a' && hora === 12) hora = 0;
  if (!h[3] && hora < 7) hora += 12; // “a las 3:00” sin más es por la tarde.
  if (hora > 23) return null;
  const base = new Date(recibido || Date.now());
  const armar = (anio) => new Date(anio, MESES[m[2]], Number(m[1]), hora, Number(h[2] || 0));
  let f = armar(m[3] ? Number(m[3]) : base.getFullYear());
  if (!m[3] && f.getTime() < base.getTime() - 24 * 60 * 60 * 1000) f = armar(base.getFullYear() + 1);
  return f.getDate() === Number(m[1]) ? f : null;
}

/** Qué dice un correo de proceso o de postulación. Función pura. */
function leerPostulacion(correo, categoria) {
  const texto = String(correo.asunto || '') + '\n' + sinCitas_(correo.texto).slice(0, 1500);
  const etapa = categoria === 'postulaciones_enviadas' ? 'enviada' : leerEtapa(correo);
  const palabra = (v) => !/^(junio|enero|tu|el|la|hola|google)$/.test(normalizar(v)) && v.length > 2;
  let cargo = primeraCoincidencia_(LEER_CARGO, texto, palabra);
  const empresa = leerEmpresa_(correo, texto, cargo);
  // “Analista de datos Empresa Uno”: el cargo no lleva la empresa pegada.
  if (empresa && cargo.endsWith(' ' + empresa)) cargo = cargo.slice(0, -empresa.length).trim();
  return {
    empresa: empresa,
    cargo: cargo,
    etapa: etapa,
    cita: etapa === 'entrevista' ? leerCita(texto, correo.fecha) : null,
  };
}

function claveEmpresa_(t) {
  return normalizar(t).replace(/\b(s\.? ?a\.? ?s|s\.? ?a|ltda|inc|llc|corp)\b\.?/g, '').replace(/[^a-z0-9]+/g, '');
}

function mismoCargo_(a, b) {
  const x = normalizar(a);
  const y = normalizar(b);
  return !x || !y || x.includes(y) || y.includes(x);
}

/** La misma conversación, o la misma empresa con un cargo compatible. */
function buscarPostulacion_(filas, id, leido) {
  const porHilo = filas.findIndex((f) => lista_(f[P.hilos]).includes(id));
  if (porHilo >= 0) return porHilo;
  const clave = claveEmpresa_(leido.empresa);
  if (!clave) return -1;
  for (let i = filas.length - 1; i >= 0; i--) {
    if (leido.etapa === 'enviada' && FINALES.includes(filas[i][P.estado])) continue; // Se postuló otra vez.
    if (claveEmpresa_(filas[i][P.empresa]) === clave && mismoCargo_(filas[i][P.cargo], leido.cargo)) return i;
  }
  return -1;
}

/** Un estado que escribió la persona no se cambia: el nuevo queda como sugerencia. */
function actualizarPostulacion_(f, id, correo, leido) {
  const nuevo = ESTADO_DE_ETAPA[leido.etapa];
  const esReciente = correo.fecha >= aMs_(f[P.novedad]);
  const manual = String(f[P.estado]) !== String(f[P.leido]);
  const actual = String(f[P.leido] || 'Enviada');
  const rango = (e) => (e === 'Sin respuesta' ? 0 : ESTADOS.indexOf(e));
  const avanza = rango(nuevo) > rango(actual);
  if (!f[P.empresa] || f[P.empresa] === SIN_EMPRESA) f[P.empresa] = leido.empresa || SIN_EMPRESA;
  f[P.cargo] = f[P.cargo] || leido.cargo;
  if (leido.etapa === 'enviada' && (!f[P.enviada] || correo.fecha < aMs_(f[P.enviada]))) f[P.enviada] = new Date(correo.fecha);
  // Un correo viejo que se lee después puede completar datos, pero no hacer retroceder el proceso.
  if (nuevo !== actual && avanza && (esReciente || !FINALES.includes(actual)) || (esReciente && actual === 'Rechazada' && leido.etapa !== 'enviada' && nuevo !== actual)) {
    f[P.leido] = nuevo;
    if (manual) f[P.paso] = 'El correo dice: ' + nuevo;
    else {
      f[P.estado] = nuevo;
      f[P.paso] = PASO[nuevo] || '';
    }
  }
  if (leido.cita && (esReciente || !f[P.entrevista])) ponerCita_(f, leido.cita);
  if (esReciente) {
    f[P.novedad] = new Date(correo.fecha);
    f[P.abrir] = enlace_(id);
  }
  f[P.hilos] = [...new Set(lista_(f[P.hilos]).concat(id))].slice(-20).join(', ');
  return f;
}

const PASO = {
  Enviada: '', 'En proceso': 'Responder a la empresa', Prueba: 'Presentar la prueba', Entrevista: 'Confirmar y preparar la entrevista',
  Oferta: 'Revisar la oferta', 'Sin respuesta': 'Escribir para preguntar o cerrarla',
};

function aMs_(v) {
  const n = v ? new Date(v).getTime() : 0;
  return isNaN(n) ? 0 : n;
}

/** Enlace que abre Google Calendar con el evento escrito: se guarda solo si la persona lo confirma. */
function ponerCita_(f, cita) {
  const dos = (n) => ('0' + n).slice(-2);
  const sello = (d) => '' + d.getFullYear() + dos(d.getMonth() + 1) + dos(d.getDate()) + 'T' + dos(d.getHours()) + dos(d.getMinutes()) + '00';
  f[P.entrevista] = cita;
  f[P.agenda] = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' +
    encodeURIComponent('Entrevista: ' + (f[P.empresa] || 'empresa') + (f[P.cargo] ? ' (' + f[P.cargo] + ')' : '')) +
    '&dates=' + sello(cita) + '/' + sello(new Date(cita.getTime() + 60 * 60 * 1000));
}

/** Recibe lo que ya se aplicó en Gmail. Un fallo aquí no afecta al orden del correo. */
function anotarPostulaciones_(items, ctx) {
  const utiles = items.filter((x) => ['proceso_activo', 'postulaciones_enviadas'].includes(x.decision.category) &&
    x.decision.source !== 'sensible' && x.decision.rule !== 'computrabajo-encuesta');
  if (!utiles.length) return;
  try {
    const filas = leerFilas_('Postulaciones');
    const previas = filas.length;
    const tocadas = {};
    utiles.forEach((x) => {
      const leido = leerPostulacion(x.correo, x.decision.category);
      let i = buscarPostulacion_(filas, x.correo.id, leido);
      if (i < 0) {
        const estado = ESTADO_DE_ETAPA[leido.etapa];
        const f = HOJAS.Postulaciones.map(() => '');
        f[P.empresa] = leido.empresa || SIN_EMPRESA;
        f[P.cargo] = leido.cargo;
        f[P.estado] = f[P.leido] = estado;
        f[P.paso] = PASO[estado] || '';
        f[P.canal] = x.correo.dominio;
        i = filas.push(f) - 1;
      }
      actualizarPostulacion_(filas[i], x.correo.id, x.correo, leido);
      tocadas[i] = true;
    });
    const h = hoja_('Postulaciones');
    Object.keys(tocadas).map(Number).filter((i) => i < previas)
      .forEach((i) => h.getRange(i + 2, 1, 1, HOJAS.Postulaciones.length).setValues([filas[i].map(celdaSegura_)]));
    agregarFilas_('Postulaciones', filas.slice(previas));
  } catch (e) {
    ctx.errores.push('Postulaciones: ' + String(e && e.message || e));
  }
}

/** Marca lo que lleva demasiados días sin novedades. Devuelve cuántas cambió. */
function marcarSinRespuesta_(cfg, ahora) {
  let n = 0;
  leerFilas_('Postulaciones').forEach((f, i) => {
    if (f[P.estado] !== 'Enviada' || f[P.leido] !== 'Enviada' || !f[P.novedad]) return;
    if (ahora - aMs_(f[P.novedad]) < cfg.diasSinRespuesta * 24 * 60 * 60 * 1000) return;
    hoja_('Postulaciones').getRange(i + 2, P.estado + 1, 1, 2).setValues([['Sin respuesta', PASO['Sin respuesta']]]);
    hoja_('Postulaciones').getRange(i + 2, P.leido + 1, 1, 1).setValues([['Sin respuesta']]);
    n++;
  });
  return n;
}

/** Solo cantidades por estado: ni empresas ni cargos. */
function contarPostulaciones_() {
  const cuenta = {};
  leerFilas_('Postulaciones').forEach((f) => { if (ESTADOS.includes(f[P.estado])) cuenta[f[P.estado]] = (cuenta[f[P.estado]] || 0) + 1; });
  return cuenta;
}

/** Correos de las categorías con recordatorio cuyo último mensaje no es tuyo, siguen en la bandeja y ya pasaron unos días. */
function sinResponder_(registro, cfg, ahora) {
  const dia = 24 * 60 * 60 * 1000;
  const yo = String(Session.getEffectiveUser().getEmail()).toLowerCase();
  const vistos = {};
  const salida = [];
  for (let i = registro.length - 1; i >= 0 && salida.length < 10 && Object.keys(vistos).length < 40; i--) {
    const f = registro[i];
    if (!(categoriaActiva(f[6]) || {}).recordar || f[13] !== 'aplicada' || vistos[f[2]]) continue;
    vistos[f[2]] = true;
    if (/no-?_?reply|no-?responder|donotreply|notificaciones?@|notifications?@/.test(direccionDe(f[4]))) continue;
    const hilo = GmailApp.getThreadById(f[2]);
    if (!hilo || !hilo.isInInbox()) continue;
    const mensajes = hilo.getMessages().filter((m) => !m.isDraft());
    const ultimo = mensajes[mensajes.length - 1];
    const dias = Math.floor((ahora - hilo.getLastMessageDate().getTime()) / dia);
    if (!ultimo || direccionDe(ultimo.getFrom()) === yo || dias < cfg.diasRecordar || dias > 30) continue;
    if (leerEtapa({ asunto: ultimo.getSubject(), texto: ultimo.getPlainBody() }) === 'rechazo') continue;
    salida.push({ id: f[2], de: f[4], asunto: f[5], dias: dias });
  }
  return salida;
}

/** Flujo principal: lee, decide, registra y aplica. */

const LIMITE_MS = 4.5 * 60 * 1000; // Apps Script corta a los 6 minutos.
const MAX_ACCIONES = 700;
const LOTE_API = 5; // Una sola llamada a la IA por petición: Render gratuito es lento.

/** La llama el activador cada hora y también el menú. */
function ejecutar() {
  return correr_(true);
}

function correr_(conRecientes) {
  return conCandado_(() => {
    completarConfig_();
    const cfg = leerConfig_();
    const ctx = nuevaEjecucion_(cfg);
    try {
      cfg.problemas.forEach((p) => ctx.errores.push('Categorias: ' + p));
      alCambiarCategorias_();
      if (cfg.usarApi) intentarSincronizar_(ctx);
      reintentarPendientes_(ctx);
      if (conRecientes) procesarHilos_(GmailApp.getInboxThreads(0, cfg.lote), ctx);
      if (cfg.real) limpiarAcumulado_(ctx);
      if (cfg.real) revisarPostulacionesDelDia_(cfg);
      if (cfg.real) mantenerCategorias_(ctx);
    } catch (e) {
      ctx.errores.push(String(e && e.message || e));
    }
    return cerrarEjecucion_(ctx);
  });
}

function revisarPostulacionesDelDia_(cfg) {
  const props = PropertiesService.getScriptProperties();
  const hoy = new Date().toDateString();
  if (props.getProperty('DIA_POSTULACIONES') === hoy) return;
  marcarSinRespuesta_(cfg, Date.now());
  props.setProperty('DIA_POSTULACIONES', hoy);
}

/** Sin el servicio, las reglas siguen funcionando y lo demás queda pendiente. */
function intentarSincronizar_(ctx) {
  try {
    sincronizar_(ctx);
  } catch (e) {
    ctx.sinApi = true;
    ctx.errores.push(String(e && e.message || e));
  }
}

function conCandado_(f) {
  const candado = LockService.getScriptLock();
  if (!candado.tryLock(1000)) return 'Ya hay una ejecución en curso.';
  try {
    return f();
  } finally {
    candado.releaseLock();
  }
}

function nuevaEjecucion_(cfg) {
  return {
    cfg: cfg, run: Utilities.getUuid(), inicio: Date.now(), limite: Date.now() + LIMITE_MS,
    estado: leerEstado_(), etiquetas: {}, vistos: {}, reglasApi: [], reintentarHashes: {}, archivados: {},
    total: 0, aplicados: 0, saltados: 0, sensibles: 0, errores: [], decisiones: [], acciones: [], simuladas: [],
  };
}

function hayTiempo_(ctx) {
  return Date.now() < ctx.limite;
}

/** Ya procesado: mismo último mensaje y una situación final. */
function yaProcesado_(ctx, id, fecha) {
  const e = ctx.estado[id];
  if (!e || e.fecha < fecha) return false;
  // Quien pide otra limpieza quiere volver a ordenar lo que deshizo antes.
  if (e.situacion === 'deshecho' && ctx.limpieza) return false;
  if (e.situacion === 'sin_ia') return !ctx.cfg.usarApi;
  if (e.situacion === 'pendiente') return !ctx.reintentarHashes[e.hash] && e.reintentar > Date.now();
  return true;
}

function procesarHilos_(hilos, ctx) {
  const listos = [];
  const paraApi = [];
  for (const hilo of hilos) {
    if (!hayTiempo_(ctx)) break;
    const id = hilo.getId();
    if (ctx.vistos[id]) continue;
    ctx.vistos[id] = true;
    if (ctx.cfg.real && yaProcesado_(ctx, id, hilo.getLastMessageDate().getTime())) {
      ctx.saltados++;
      continue;
    }
    try {
      const correo = leerHilo_(hilo, ctx.cfg);
      if (!correo) { ctx.saltados++; continue; }
      ctx.total++;
      const d = decidirSinIa_(correo, ctx);
      if (d) {
        if (d.source === 'sensible') ctx.sensibles++;
        listos.push({ hilo: hilo, correo: correo, decision: d });
        continue;
      }
      if (!ctx.cfg.usarApi) {
        listos.push({ hilo: hilo, correo: correo, situacion: 'sin_ia', decision: revision_('Ninguna regla lo reconoce') });
        continue;
      }
      const envio = prepararParaApi(correo, ctx.cfg.misNombres);
      if (envio.problema) {
        listos.push({ hilo: hilo, correo: correo, decision: revision_('No se envió: ' + envio.problema.toLowerCase()) });
      } else {
        paraApi.push({ hilo: hilo, correo: correo, envio: envio });
      }
    } catch (e) {
      ctx.errores.push('Hilo ' + id + ': ' + String(e && e.message || e));
    }
  }
  aplicarDecisiones_(listos, ctx);
  for (let i = 0; i < paraApi.length && hayTiempo_(ctx); i += LOTE_API) {
    aplicarDecisiones_(consultarApi_(paraApi.slice(i, i + LOTE_API), ctx), ctx);
  }
}

function revision_(motivo) {
  return { category: 'por_revisar', reason: motivo, source: 'revision' };
}

function decidirSinIa_(correo, ctx) {
  return detectarSensible({ de: correo.de, dominio: correo.dominio, asunto: correo.asunto, texto: correo.todo }) ||
    clasificarPorReglas(correo, ctx.cfg.reglas.concat(ctx.reglasApi)) ||
    (ctx.cfg.usarApi && !ctx.cfg.enviarPersonales ? decidirPersonal(correo) : null);
}

function consultarApi_(lote, ctx) {
  let respuesta;
  const porHash = {};
  const items = lote.map((x) => {
    const hash = hashHilo_(x.correo.id);
    porHash[hash] = x;
    return {
      thread_hash: hash,
      last_message_at: new Date(x.correo.fecha).toISOString(),
      gmail_ref: ctx.cfg.enviarEnlace ? x.correo.id : null,
      domain: x.correo.dominio,
      subject: x.envio.subject,
      snippet: x.envio.snippet,
      active_signal: hayIndicioDeProceso(x.correo),
    };
  });
  try {
    if (ctx.sinApi) throw new Error('');
    respuesta = llamarApi_(ctx.cfg, 'POST', '/v1/classify', {
      run: { id: ctx.run, mode: ctx.cfg.real ? 'real' : 'simulacion', started_at: new Date(ctx.inicio).toISOString() },
      items: items,
    });
  } catch (e) {
    if (!ctx.sinApi) ctx.errores.push(String(e.message || e));
    // El correo no se pierde: queda en la bandeja y se reintenta.
    items.forEach((it) => dejarPendiente_(ctx, porHash[it.thread_hash], it.thread_hash, Date.now() + 15 * 60 * 1000));
    return [];
  }
  const salida = [];
  items.forEach((it) => {
    const x = porHash[it.thread_hash];
    const r = (respuesta.results || []).find((y) => y.thread_hash === it.thread_hash);
    if (!r || r.status === 'pending') {
      dejarPendiente_(ctx, x, it.thread_hash, r && r.retry_at ? Date.parse(r.retry_at) : Date.now() + 15 * 60 * 1000);
      return;
    }
    const c = categoriaActiva(r.category);
    // La API no puede usar una categoría que solo se decide con reglas.
    const valida = c && !c.solo_reglas && r.status === 'classified';
    salida.push({
      hilo: x.hilo, correo: x.correo, desdeApi: true,
      decision: valida ? { category: r.category, reason: r.reason, source: r.source } : revision_(r.reason || 'Respuesta no válida'),
    });
  });
  return salida;
}

function dejarPendiente_(ctx, x, hash, cuando) {
  if (ctx.cfg.real) {
    guardarEstado_(ctx.estado, [{ id: x.correo.id, hash: hash, fecha: x.correo.fecha, categoria: '', situacion: 'pendiente', reintentar: cuando }]);
  } else {
    ctx.simuladas.push(filaSimulada_(x.correo, revision_('Pendiente: el servicio de IA no respondió'), 'Nada, se reintenta'));
  }
}

function filaSimulada_(correo, d, accion) {
  return [new Date(correo.fecha), correo.de, correo.asunto, categoriaPorId(d.category).nombre, accion, d.source, d.reason, enlace_(correo.id)];
}

function enlace_(id) {
  return 'https://mail.google.com/mail/#all/' + id;
}

function accionEnTexto_(x, plan, cfg) {
  const c = categoriaPorId(x.decision.category);
  if (plan.archivar) return 'Etiquetar y archivar';
  return c.dias && debeArchivar(c.id, x.correo, cfg.protegidos) ? 'Etiquetar y archivar a los ' + c.dias + ' días' : 'Etiquetar y dejar en bandeja';
}

/** Primero registra el plan y después lo aplica: así un corte a mitad se puede deshacer. */
function aplicarDecisiones_(items, ctx) {
  if (!items.length) return;
  const planes = items.map((x) => planear_(x.hilo, x.correo, x.decision, ctx.cfg));
  if (!ctx.cfg.real) {
    items.forEach((x, i) => {
      ctx.simuladas.push(filaSimulada_(x.correo, x.decision, accionEnTexto_(x, planes[i], ctx.cfg)));
      anotarParaApi_(ctx, x, planes[i], false);
    });
    return;
  }
  const hashes = items.map((x) => (ctx.cfg.usarApi ? hashHilo_(x.correo.id) : ''));
  const primera = agregarFilas_('Registro', items.map((x, i) => [
    new Date(), ctx.run, x.correo.id, hashes[i], x.correo.de, x.correo.asunto, x.decision.category, x.decision.source,
    x.decision.reason, categoriaPorId(x.decision.category).prioridad, planes[i].poner, planes[i].quitar.join(', '),
    planes[i].archivar ? 'SI' : 'NO', 'planeada', ctx.limpieza || '',
  ]));
  SpreadsheetApp.flush();
  const situaciones = items.map((x, i) => {
    try {
      aplicar_(x.hilo, planes[i], ctx.etiquetas);
      if (planes[i].archivar) ctx.archivados[x.correo.id] = true;
      anotarParaApi_(ctx, x, planes[i], true);
      ctx.aplicados++;
      return ['aplicada'];
    } catch (e) {
      ctx.errores.push('Hilo ' + x.correo.id + ': ' + String(e && e.message || e));
      return ['planeada'];
    }
  });
  hoja_('Registro').getRange(primera, 14, situaciones.length, 1).setValues(situaciones);
  guardarEstado_(ctx.estado, items.filter((x, i) => situaciones[i][0] === 'aplicada').map((x) => ({
    id: x.correo.id, hash: ctx.cfg.usarApi ? hashHilo_(x.correo.id) : '', fecha: x.correo.fecha,
    categoria: x.decision.category, situacion: x.situacion || 'lista',
  })));
  anotarPostulaciones_(items.filter((x, i) => situaciones[i][0] === 'aplicada' && !x.decision.vencido), ctx);
}

/** De lo sensible la API solo recibe la cantidad, nunca el hilo. */
function anotarParaApi_(ctx, x, plan, aplicada) {
  if (!ctx.cfg.usarApi || x.decision.source === 'sensible') return;
  const hash = hashHilo_(x.correo.id);
  if (!x.desdeApi) {
    ctx.decisiones.push({
      thread_hash: hash, last_message_at: new Date(x.correo.fecha).toISOString(), domain: x.correo.dominio,
      gmail_ref: ctx.cfg.enviarEnlace ? x.correo.id : null,
      category: x.decision.category, source: x.decision.source, reason: x.decision.reason,
    });
  }
  ctx.acciones.push({ thread_hash: hash, type: 'label', applied: aplicada });
  if (plan.archivar) ctx.acciones.push({ thread_hash: hash, type: 'archive', applied: aplicada });
}

function reintentarPendientes_(ctx) {
  if (!ctx.cfg.real || !ctx.cfg.usarApi) return;
  const ids = Object.keys(ctx.estado)
    .filter((id) => ctx.estado[id].situacion === 'pendiente' && !yaProcesado_(ctx, id, ctx.estado[id].fecha))
    .slice(0, 20);
  procesarHilos_(ids.map((id) => GmailApp.getThreadById(id)).filter(Boolean), ctx);
}

/**
 * Correo acumulado: recorre la bandeja anterior a la fecha de inicio.
 * Solo avanza por los hilos que siguen en la bandeja, porque los archivados
 * salen de la búsqueda. Repite la vuelta hasta que ya no haya nada nuevo o se
 * complete la cantidad pedida. Solo cuenta lo aplicado: un correo que falla
 * siempre no la deja dando vueltas.
 */
function limpiarAcumulado_(ctx) {
  const props = PropertiesService.getScriptProperties();
  const crudo = props.getProperty('ACUMULADO');
  if (!crudo) return;
  const a = JSON.parse(crudo);
  ctx.limpieza = a.id || '';
  // El informe a la API no puede pasar de 256 KB; el resto sigue en la próxima ejecución.
  while (hayTiempo_(ctx) && ctx.acciones.length < MAX_ACCIONES) {
    if (!props.getProperty('ACUMULADO')) return; // La detuvieron desde el menú.
    if (a.quedan === 0) return terminarLimpieza_(a, ctx);
    const hilos = GmailApp.search('in:inbox before:' + a.antes, a.desde, a.quedan ? Math.min(ctx.cfg.lote, a.quedan) : ctx.cfg.lote);
    if (!hilos.length) {
      if (!a.nuevos) return terminarLimpieza_(a, ctx);
      a.desde = 0;
      a.nuevos = 0;
    } else {
      const antes = ctx.aplicados;
      procesarHilos_(hilos, ctx);
      const hechos = ctx.aplicados - antes;
      const archivados = hilos.filter((h) => ctx.archivados[h.getId()]).length;
      a.nuevos += hechos;
      a.desde += hilos.length - archivados;
      a.hechos = (a.hechos || 0) + hechos;
      a.archivados = (a.archivados || 0) + archivados;
      if (a.quedan) a.quedan -= hechos;
    }
    if (props.getProperty('ACUMULADO')) props.setProperty('ACUMULADO', JSON.stringify(a));
  }
}

/** La llama su propio activador cada 5 minutos hasta terminar. */
function continuarLimpieza() {
  if (!PropertiesService.getScriptProperties().getProperty('ACUMULADO') || !leerConfig_().real) return detenerLimpieza_();
  return correr_(false);
}

/** Devuelve cuántos correos llevaba, o null si no había una limpieza en curso. */
function detenerLimpieza_() {
  const props = PropertiesService.getScriptProperties();
  const crudo = props.getProperty('ACUMULADO');
  props.deleteProperty('ACUMULADO');
  borrarActivadores_(['continuarLimpieza']);
  return crudo ? JSON.parse(crudo).hechos || 0 : null;
}

/** Un lote del deshacer completo. Si no alcanza el tiempo, su activador sigue cada 5 minutos. */
function continuarDeshacer() {
  const props = PropertiesService.getScriptProperties();
  return conCandado_(() => {
    const id = props.getProperty('DESHACER_LIMPIEZA');
    const terminar = () => {
      props.deleteProperty('DESHACER_LIMPIEZA');
      borrarActivadores_(['continuarDeshacer']);
    };
    if (!id) return terminar();
    const r = deshacerFilas_((f) => f[14] === id, Date.now() + LIMITE_MS);
    const cfg = leerConfig_();
    const items = r.hechos.filter((x) => x.thread_hash).map((x) => ({ run_id: x.run_id, thread_hash: x.thread_hash }));
    for (let i = 0; cfg.usarApi && i < items.length; i += 500) {
      try {
        llamarApi_(cfg, 'POST', '/v1/sync/ack', { undone_items: items.slice(i, i + 500) });
      } catch (e) {
        r.errores.push('El panel no se enteró: ' + String(e.message || e));
      }
    }
    if (!r.quedan) terminar();
    return r;
  });
}

function terminarLimpieza_(a, ctx) {
  detenerLimpieza_();
  const pendientes = Object.keys(ctx.estado).filter((id) => ctx.estado[id].situacion === 'pendiente').length;
  try {
    MailApp.sendEmail({
      to: Session.getEffectiveUser().getEmail(),
      subject: 'Tamiz: limpieza terminada',
      htmlBody: '<p>' + (a.hechos || 0) + ' correos ordenados y ' + (a.archivados || 0) + ' archivados. No se borró ninguno.</p>' +
        (pendientes ? '<p>' + pendientes + ' siguen pendientes porque la IA no respondió. Se reintentan en las próximas ejecuciones.</p>' : '') +
        '<p>El detalle está en la pestaña Registro de tu hoja.</p>',
    });
  } catch (e) {
    console.warn('No se pudo avisar del final de la limpieza: ' + e.message);
  }
}

/** Órdenes del panel: deshacer, correcciones y reglas aprobadas. */
function sincronizar_(ctx) {
  const s = llamarApi_(ctx.cfg, 'GET', '/v1/sync');
  enviarCategorias_(ctx.cfg, s.categories_version);
  ctx.reglasApi = s.rules || [];
  (s.retry || []).forEach((h) => { ctx.reintentarHashes[h] = true; });
  if (!ctx.cfg.real) return;
  const hechos = { undone_runs: [], corrections: [] };
  (s.undo_runs || []).forEach((run) => {
    const r = deshacerEjecucion_(run);
    if (r.errores.length) ctx.errores.push('Deshacer: ' + r.errores[0]);
    else hechos.undone_runs.push(run);
  });
  ctx.estado = leerEstado_();
  const porHash = {};
  Object.keys(ctx.estado).forEach((id) => { if (ctx.estado[id].hash) porHash[ctx.estado[id].hash] = id; });
  (s.corrections || []).forEach((c) => {
    const id = porHash[c.thread_hash];
    const hilo = id && GmailApp.getThreadById(id);
    if (hilo && categoriaActiva(c.category)) corregir_(hilo, c.category, ctx);
    hechos.corrections.push(c.id);
  });
  if (hechos.undone_runs.length || hechos.corrections.length) llamarApi_(ctx.cfg, 'POST', '/v1/sync/ack', hechos);
}

function corregir_(hilo, categoria, ctx) {
  const correo = leerHilo_(hilo, ctx.cfg);
  if (!correo) return;
  const c = categoriaPorId(categoria);
  if ((!c.archivar || c.dias) && !hilo.isInInbox()) hilo.moveToInbox();
  aplicarDecisiones_([{ hilo: hilo, correo: correo, desdeApi: true, decision: { category: categoria, reason: 'Corregido en el panel', source: 'correccion' } }], ctx);
  ctx.vistos[correo.id] = true;
  aprenderDe_(correo, categoria, ctx);
}

function cerrarEjecucion_(ctx) {
  const modo = ctx.cfg.real ? 'real' : 'simulacion';
  if (!ctx.cfg.real) {
    const h = hoja_('Simulacion');
    if (h.getLastRow() > 1) h.getRange(2, 1, h.getLastRow() - 1, HOJAS.Simulacion.length).clearContent();
    agregarFilas_('Simulacion', ctx.simuladas);
  }
  if (ctx.cfg.usarApi && !ctx.sinApi) {
    try {
      llamarApi_(ctx.cfg, 'POST', '/v1/actions', {
        run: {
          id: ctx.run, mode: modo, started_at: new Date(ctx.inicio).toISOString(), finished_at: new Date().toISOString(),
          total: ctx.total, skipped: ctx.saltados, sensitive: ctx.sensibles, errors: ctx.errores.length,
        },
        funnel: ctx.cfg.real ? contarPostulaciones_() : {},
        decisions: ctx.decisiones,
        actions: ctx.acciones,
      });
    } catch (e) {
      ctx.errores.push('No se pudo informar a la API: ' + String(e.message || e));
    }
  }
  agregarFilas_('Ejecuciones', [[ctx.run, new Date(ctx.inicio), new Date(), modo, ctx.total, ctx.saltados, ctx.errores.length, ctx.errores.slice(0, 5).join(' | ')]]);
  vigilarFallos_(ctx);
  return (ctx.cfg.real ? 'Listo' : 'Simulación lista, no se movió nada') + ': ' + ctx.total + ' revisados, ' +
    ctx.saltados + ' sin cambios, errores: ' + ctx.errores.length + '.';
}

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

/**
 * Análisis del correo: propone categorías y muestra a qué listas estás suscrito.
 * Solo lee. De aquí salen dominios y asuntos enmascarados; lo sensible y las
 * direcciones se quedan en Google.
 */

const VENTANAS = [[0, 30], [30, 90], [90, 180], [180, 365]]; // Días hacia atrás: así no manda solo la última semana.
const MAX_MUESTRA = 1000;
const MAX_GRUPOS = 105;
const GRUPOS_POR_PETICION = 35;
const MINIMO_POR_CATEGORIA = 3;
const MAX_NUEVAS = 8;

function analizarCorreo() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Analizar mi correo',
    '¿Cuántos correos analizo? Se toman de distintas fechas del último año. Con 300 suele bastar; el máximo es ' + MAX_MUESTRA + '.\n\n' +
    'No cambia nada en tu correo. Tarda de uno a cinco minutos.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const n = leerCantidad_(r.getResponseText());
  if (!n) return avisar_('No empezó. Escribe un número, por ejemplo 300.');
  avisar_(conCandado_(() => analizar_(Math.min(n, MAX_MUESTRA))));
}

function analizar_(cantidad) {
  const cfg = leerConfig_();
  const ctx = { limite: Date.now() + LIMITE_MS };
  alCambiarCategorias_();
  progreso_('Leyendo remitentes y asuntos…');
  const correos = reunirMuestra_(cantidad, Date.now() + LIMITE_MS / 2);
  if (!correos.length) return 'No encontré correos del último año para analizar.';
  const grupos = agrupar_(correos, cfg);
  const partes = [correos.length + ' correos analizados, de ' + Object.keys(grupos).length + ' remitentes.'];
  if (cfg.usarApi) {
    try {
      partes.push(sugerir_(Object.values(grupos), cfg, ctx));
    } catch (e) {
      partes.push('No se pudieron sugerir categorías: ' + e.message + ' Vuelve a intentarlo en unos minutos.');
    }
  } else {
    partes.push('Para sugerir categorías hace falta la IA: usa Conectar con el servicio.');
  }
  progreso_('Buscando suscripciones…');
  const s = listarSuscripciones_(Object.values(grupos), cfg, ctx);
  partes.push(s ? s + ' suscripciones en la pestaña Suscripciones.' : 'No encontré suscripciones.');
  return partes.join('\n\n');
}

function progreso_(texto) {
  SpreadsheetApp.getActive().toast(texto, 'Tamiz', 60);
}

/** Reparte la cantidad entre las ventanas; lo que falte en una pasa a la siguiente. */
function reunirMuestra_(cantidad, limite) {
  const yo = String(Session.getEffectiveUser().getEmail()).toLowerCase();
  const ahora = Math.floor(Date.now() / 1000);
  const salida = [];
  VENTANAS.forEach((v, i) => {
    let faltan = Math.ceil((cantidad - salida.length) / (VENTANAS.length - i));
    const consulta = '-in:sent -in:drafts -in:chats after:' + (ahora - v[1] * 86400) + ' before:' + (ahora - v[0] * 86400);
    for (let desde = 0; faltan > 0 && Date.now() < limite; desde += 100) {
      const hilos = GmailApp.search(consulta, desde, Math.min(faltan, 100));
      if (!hilos.length) break;
      GmailApp.getMessagesForThreads(hilos).forEach((mensajes) => {
        const m = mensajes.filter((x) => !x.isDraft() && direccionDe(x.getFrom()) !== yo).pop();
        if (!m) return;
        const de = m.getFrom();
        salida.push({ de: de, direccion: direccionDe(de), dominio: dominioDe(de), asunto: m.getSubject() || '', fecha: m.getDate(), leido: !m.isUnread(), mensaje: m });
      });
      faltan -= hilos.length;
    }
  });
  return salida;
}

/** Un grupo por dirección. Las personas con correo gratuito forman un solo grupo por dominio. */
function agrupar_(correos, cfg) {
  const grupos = {};
  correos.forEach((c) => {
    if (!c.direccion) return;
    const personal = CORREO_PERSONAL.includes(c.dominio);
    const g = grupos[personal ? c.dominio : c.direccion] = grupos[personal ? c.dominio : c.direccion] ||
      { de: c.de, direccion: c.direccion, dominio: c.dominio, personal: personal, n: 0, leidos: 0, sensibles: 0, regla: {}, asuntos: [], ultimo: c.fecha, mensaje: c.mensaje };
    g.n++;
    if (c.leido) g.leidos++;
    if (c.fecha >= g.ultimo) { g.ultimo = c.fecha; g.mensaje = c.mensaje; g.de = c.de; }
    const correo = { de: c.de, dominio: c.dominio, asunto: c.asunto, texto: '' };
    if (detectarSensible(correo)) { g.sensibles++; return; }
    const regla = clasificarPorReglas(correo, cfg.reglas);
    if (regla) g.regla[regla.category] = (g.regla[regla.category] || 0) + 1;
    // De una persona no salen ni los asuntos: su grupo se cuenta aquí.
    if (!cfg.enviarPersonales && mensajePersonal(correo)) { g.personas = (g.personas || 0) + 1; return; }
    if (g.asuntos.length >= 3) return;
    const envio = prepararParaApi(correo, cfg.misNombres);
    const asunto = envio.subject.slice(0, 120);
    if (!envio.problema && asunto && !g.asuntos.includes(asunto)) g.asuntos.push(asunto);
  });
  return grupos;
}

function sugerir_(todos, cfg, ctx) {
  // Los grupos con algo sensible no salen: ni su dominio.
  const visibles = todos.filter((g) => !g.sensibles && (g.asuntos.length || g.personas)).sort((a, b) => b.n - a.n);
  const personas = CATEGORIAS_EXTRA.find((c) => c.id === 'personas');
  const suya = categoriaActiva('personas') || personas;
  visibles.forEach((g) => { if (!g.asuntos.length) g.va = suya.nombre; });
  // Si esta cuenta no tiene Personas y le escriben, se sugiere sin preguntar a la IA.
  const propias = !categoriaActiva('personas') && visibles.some((g) => g.va === suya.nombre) ?
    [{ name: personas.nombre, description: personas.descripcion, priority: personas.prioridad }] : [];
  // Lo que las reglas ya resuelven siempre igual tampoco: se cuenta aquí.
  visibles.forEach((g) => {
    const r = Object.keys(g.regla);
    if (r.length === 1 && g.regla[r[0]] === g.n) g.va = categoriaPorId(r[0]).nombre;
  });
  const grupos = visibles.filter((g) => !g.va).slice(0, MAX_GRUPOS);
  const activas = CATEGORIAS.filter((c) => c.activa !== false && c.id !== 'por_revisar');
  if (!grupos.length) return escribirSugerencias_(visibles, propias, activas);
  const lotes = [];
  for (let i = 0; i < grupos.length; i += GRUPOS_POR_PETICION) {
    lotes.push(grupos.slice(i, i + GRUPOS_POR_PETICION).map((g, j) => ({ id: i + j, domain: g.dominio, count: g.n, subjects: g.asuntos })));
  }
  const ficha = (c) => ({ name: c.nombre, description: c.descripcion, priority: c.prioridad });
  const sinUsar = categoriasSinUsar_().map(ficha);
  let nuevas = [];
  const pedir = (cuerpo) => {
    if (!hayTiempo_(ctx)) throw new Error('se acabó el tiempo. Prueba con menos correos.');
    return llamarApi_(cfg, 'POST', '/v1/suggest', cuerpo, ctx.limite);
  };
  lotes.forEach((lote, i) => {
    progreso_('La IA propone categorías: parte ' + (i + 1) + ' de ' + lotes.length + '…');
    nuevas = pedir({ stage: 'propose', groups: lote, categories: activas.map(ficha), draft: nuevas, library: sinUsar, limit: MAX_NUEVAS }).categories || [];
  });
  const opciones = activas.filter((c) => !c.solo_reglas).map(ficha).concat(nuevas);
  lotes.forEach((lote, i) => {
    progreso_('Comprobando a cuántos correos sirven: parte ' + (i + 1) + ' de ' + lotes.length + '…');
    (pedir({ stage: 'assign', groups: lote, categories: opciones }).assignments || []).forEach((a) => { if (grupos[a.id]) grupos[a.id].va = a.name; });
  });
  const otras = nuevas.filter((c) => !propias.some((p) => normalizar(p.name) === normalizar(c.name)));
  return escribirSugerencias_(visibles.filter((g) => g.va || grupos.includes(g)), propias.concat(otras), activas);
}

/** Dominios que siempre van a la misma categoría: pueden ser una regla y ahorrar la IA. */
function dominiosClaros_(grupos, nombre, conRegla) {
  const por = {};
  grupos.forEach((g) => {
    const x = por[g.dominio] = por[g.dominio] || { n: 0, va: {}, sabe: false };
    x.n += g.n;
    x.va[g.va || ''] = true;
    if (Object.keys(g.regla).length) x.sabe = true;
  });
  return Object.keys(por).filter((d) => por[d].n >= MINIMO_POR_CATEGORIA && Object.keys(por[d].va).length === 1 && por[d].va[nombre] &&
    !por[d].sabe && !CORREO_PERSONAL.includes(d) && !conRegla.includes(d));
}

function escribirSugerencias_(grupos, nuevas, activas) {
  const conRegla = leerFilas_('Reglas').map((f) => String(f[0]).toLowerCase().trim());
  const total = grupos.length && grupos.reduce((s, g) => s + g.n, 0);
  const contar = (nombre) => grupos.filter((g) => g.va === nombre);
  const suma = (gs) => gs.reduce((s, g) => s + g.n, 0);
  const ejemplos = (gs) => gs.slice(0, 5).map((g) => (g.personal ? g.dominio : g.direccion) + ' (' + g.n + ')').join('\n');
  // Una categoría con muy pocos correos estorba más de lo que ordena.
  const utiles = nuevas.filter((c) => suma(contar(c.name)) >= MINIMO_POR_CATEGORIA);
  const filas = utiles.map((c) => ['Agregar', limpiarNombre_(c.name), c.description, PRIORIDADES[c.priority] || PRIORIDADES.media, ARCHIVAR.nunca, '',
    suma(contar(c.name)), ejemplos(contar(c.name)), dominiosClaros_(grupos, c.name, conRegla).join(', ')]).sort((a, b) => b[6] - a[6]);
  const yaHay = activas.filter((c) => !c.solo_reglas).map((c) => [c, c.archivar ? '' : dominiosClaros_(grupos, c.nombre, conRegla).join(', ')]).map(([c, dominios]) => [
    dominios ? 'Solo reglas' : 'Ya la tienes', c.nombre, c.descripcion, PRIORIDADES[c.prioridad],
    ARCHIVAR[c.archivar ? c.dias || 'ya' : 'nunca'], '', suma(contar(c.nombre)), ejemplos(contar(c.nombre)), dominios]).sort((a, b) => b[6] - a[6]);
  vaciar_('Sugerencias');
  agregarFilas_('Sugerencias', filas.concat(yaHay));
  const caben = suma(grupos.filter((g) => g.va && (utiles.some((c) => c.name === g.va) || activas.some((c) => c.nombre === g.va))));
  const conReglas = yaHay.filter((f) => f[8]).length;
  const vacias = yaHay.filter((f) => !f[6]).map((f) => f[1]);
  return (filas.length ? filas.length + ' categorías nuevas sugeridas: ' + filas.map((f) => f[1] + ' (' + f[6] + ')').join(', ') + '.\n' +
      'Revísalas en la pestaña Sugerencias: puedes cambiarles el nombre, unirlas o descartarlas. Después elige Categorías > Aplicar las sugerencias.' : 'Tus categorías ya cubren lo que recibes: no sugiero ninguna nueva.') +
    '\n\nCon ellas encaja el ' + Math.round(caben / (total || 1) * 100) + ' % de los correos comparados; el resto iría a Por revisar o lo decidiría cada mensaje.' +
    (conReglas ? '\n\nTambién hay reglas por dominio para ' + conReglas + ' categorías que ya tienes: evitan usar la IA con esos remitentes.' : '') +
    (vacias.length ? '\n\nNo encontré correos para: ' + vacias.join(', ') + '. Puedes desactivarlas.' : '');
}

function vaciar_(nombre) {
  const h = hoja_(nombre);
  if (h.getLastRow() > 1) h.getRange(2, 1, h.getLastRow() - 1, HOJAS[nombre].length).clearContent();
}

/** Pasa a Categorias y Reglas lo que la persona dejó aprobado. */
function aplicarSugerencias() {
  const filas = leerFilas_('Sugerencias');
  const quiere = (f) => normalizar(f[0]);
  const elegidas = filas.map((f, i) => ({ f: f, i: i })).filter((x) => ['agregar', 'unir', 'solo reglas'].includes(quiere(x.f)) && limpiarNombre_(x.f[1]));
  if (!elegidas.length) return avisar_('No hay sugerencias por aplicar. Usa primero Categorías > Analizar mi correo.');
  usarCategorias_();
  const buscar = (nombre) => CATEGORIAS.find((c) => normalizar(c.nombre) === normalizar(limpiarNombre_(nombre)));
  const sinDestino = elegidas.filter((x) => quiere(x.f) === 'unir' && (buscar(x.f[5]) || { activa: false }).activa === false);
  if (sinDestino.length) return avisar_('Falta elegir “Unir con” para: ' + sinDestino.map((x) => x.f[1]).join(', ') + '. No se aplicó nada.');
  const nuevas = elegidas.filter((x) => quiere(x.f) === 'agregar' && !(buscar(x.f[1]) || {}).fila);
  const apagadas = elegidas.filter((x) => quiere(x.f) === 'agregar' && (buscar(x.f[1]) || {}).activa === false);
  if (CATEGORIAS.length + nuevas.length > MAX_CATEGORIAS) return avisar_('Quedarían más de ' + MAX_CATEGORIAS + ' categorías. Une o descarta algunas.');
  if (!confirmar_('Se agregan ' + (nuevas.length + apagadas.length) + ' categorías nuevas y las reglas por dominio de la pestaña Sugerencias. Todavía no se mueve ningún correo. ¿Continuar?')) return;

  agregarFilas_('Categorias', nuevas.map((x) => {
    const prioridad = claveDe_(PRIORIDADES, x.f[3], 'media');
    // Una conocida conserva su identificador: así funcionan sus reglas y el seguimiento de postulaciones.
    const conocida = CATEGORIAS_BASE.concat(CATEGORIAS_EXTRA).find((c) => normalizar(c.nombre) === normalizar(limpiarNombre_(x.f[1])) && !categoriaPorId(c.id));
    const f = conocida ? filaDeCategoria_(conocida) :
      [limpiarNombre_(x.f[1]), x.f[2], '', '', RESUMEN[prioridad === 'alta' ? 'lista' : 'cantidad'], 'NO', DECIDE.ia, 'SI', ''];
    f[2] = PRIORIDADES[prioridad];
    f[3] = ARCHIVAR[claveDe_(ARCHIVAR, x.f[4], 'nunca')];
    return f;
  }));
  apagadas.forEach((x) => {
    const c = buscar(x.f[1]);
    hoja_('Categorias').getRange(c.fila, 3, 1, 2).setValues([[PRIORIDADES[claveDe_(PRIORIDADES, x.f[3], 'media')], ARCHIVAR[claveDe_(ARCHIVAR, x.f[4], 'nunca')]]]);
    hoja_('Categorias').getRange(c.fila, 8, 1, 1).setValues([['SI']]);
  });
  usarCategorias_();
  const conRegla = leerFilas_('Reglas').map((f) => String(f[0]).toLowerCase().trim());
  const reglas = [];
  elegidas.forEach((x) => {
    const c = buscar(quiere(x.f) === 'unir' ? x.f[5] : x.f[1]);
    lista_(x.f[8]).filter((d) => !conRegla.includes(d)).forEach((d) => {
      conRegla.push(d);
      // Una regla que archiva espera a que la persona la active.
      reglas.push([d, '', c.nombre, c.archivar ? 'NO' : 'SI']);
    });
    hoja_('Sugerencias').getRange(x.i + 2, 1, 1, 1).setValues([['Aplicada']]);
  });
  agregarFilas_('Reglas', reglas);
  alCambiarCategorias_();
  const enEspera = reglas.filter((r) => r[3] === 'NO').length;
  avisar_((nuevas.length + apagadas.length) + ' categorías nuevas y ' + reglas.length + ' reglas por dominio.' +
    (enEspera ? ' ' + enEspera + ' reglas quedaron en NO porque su categoría archiva: actívalas en la pestaña Reglas si te sirven.' : '') +
    (leerConfig_().real ? '\n\nEl modo real está activo: se usan desde la próxima ejecución. Si prefieres verlas antes, vuelve a simulación.' :
      '\n\nAhora elige 3. Ejecutar ahora para ver en la simulación cómo quedaría tu correo.'));
}

/** Listas con enlace de baja. Tamiz no se da de baja por ti: el enlace lo abre la persona. */
function listarSuscripciones_(grupos, cfg, ctx) {
  const filas = [];
  const candidatos = grupos.filter((g) => !g.personal && g.n > 1).sort((a, b) => b.n - a.n).slice(0, 60);
  for (const g of candidatos) {
    if (!hayTiempo_(ctx) || filas.length >= 40) break;
    const baja = String(g.mensaje.getHeader('List-Unsubscribe') || '');
    if (!baja) continue;
    const enlace = (baja.match(/<(https:\/\/[^<>\s"]+)>/i) || [])[1] || '';
    const mes = GmailApp.search('from:' + g.direccion + ' newer_than:30d', 0, 100).length;
    const regla = Object.keys(g.regla).sort((a, b) => g.regla[b] - g.regla[a])[0];
    filas.push([String(g.de).replace(/<[^<>]*>\s*$/, '').replace(/"/g, '').trim() || g.direccion, g.direccion, mes, Math.round(g.leidos / g.n * 100) / 100, g.ultimo,
      regla ? categoriaPorId(regla).nombre : '', enlace || 'Desde Gmail: abre el correo y toca Cancelar suscripción',
      'https://mail.google.com/mail/#search/' + encodeURIComponent('from:' + g.direccion)]);
  }
  filas.sort((a, b) => b[2] - a[2]);
  vaciar_('Suscripciones');
  agregarFilas_('Suscripciones', filas);
  return filas.length;
}

/** Fase 5: PDF, borradores con contexto y aprendizaje. Todo es opcional. */

const MAX_PDF = 5 * 1024 * 1024;

/** Lee el texto con el OCR de Google. El PDF original nunca sale de la cuenta. */
function textoDePdf_(mensaje) {
  const partes = [];
  mensaje.getAttachments({ includeInlineImages: false }).slice(0, 2).forEach((a) => {
    if (a.getContentType() !== 'application/pdf' || a.getSize() > MAX_PDF) return;
    let temporal = null;
    try {
      temporal = Drive.Files.create({ name: 'tamiz-temporal', mimeType: 'application/vnd.google-apps.document' }, a.copyBlob(), { ocrLanguage: 'es' });
      const r = UrlFetchApp.fetch('https://www.googleapis.com/drive/v3/files/' + temporal.id + '/export?mimeType=text/plain', {
        headers: { Authorization: 'Bearer ' + ScriptApp.getOAuthToken() }, muteHttpExceptions: true,
      });
      if (r.getResponseCode() === 200) partes.push(r.getContentText().slice(0, 3000));
    } catch (e) {
      console.warn('No se pudo leer un PDF');
    } finally {
      // Solo elimina la copia temporal que acaba de crear en Drive.
      if (temporal) Drive.Files.remove(temporal.id);
    }
  });
  return partes.join('\n');
}

/** El texto enmascarado se usa para ajustar el modelo y la API lo descarta. */
function aprenderDe_(correo, categoria, ctx) {
  if (detectarSensible({ de: correo.de, dominio: correo.dominio, asunto: correo.asunto, texto: correo.todo })) return;
  const envio = prepararParaApi(correo, ctx.cfg.misNombres);
  if (envio.problema) return;
  try {
    llamarApi_(ctx.cfg, 'POST', '/v1/learn', { domain: correo.dominio, subject: envio.subject, snippet: envio.snippet, category: categoria });
  } catch (e) {
    ctx.errores.push('Aprendizaje: ' + String(e.message || e));
  }
}

/** Crea borradores para los hilos con la etiqueta Tamiz/Responder. Nunca envía. */
function crearBorradores() {
  return conCandado_(() => {
    const cfg = leerConfig_();
    if (!cfg.usarApi) return 'Los borradores necesitan la API.';
    const etiqueta = GmailApp.getUserLabelByName(PREFIJO + 'Responder') || GmailApp.createLabel(PREFIJO + 'Responder');
    const porHash = {};
    const estado = leerEstado_();
    Object.keys(estado).forEach((id) => { if (estado[id].hash) porHash[estado[id].hash] = id; });
    let hechos = 0;
    let omitidos = 0;
    etiqueta.getThreads(0, 5).forEach((hilo) => {
      const correo = leerHilo_(hilo, cfg);
      if (!correo || detectarSensible({ de: correo.de, dominio: correo.dominio, asunto: correo.asunto, texto: correo.todo })) { omitidos++; return; }
      const op = { nombres: cfg.misNombres.concat(nombreRemitente(correo.de)), numerar: true };
      const m = enmascarar(correo.asunto + '\n' + correo.texto.slice(0, 2000), op);
      if (quedanDatos(m.texto)) { omitidos++; return; }
      const similares = llamarApi_(cfg, 'POST', '/v1/search', { text: m.texto.slice(0, 700), limit: 3 }).results
        .map((r) => porHash[r.thread_hash]).filter((id) => id && id !== correo.id);
      const contexto = similares.map((id) => {
        const otro = leerHilo_(GmailApp.getThreadById(id), cfg);
        const e = otro && prepararParaApi(otro, cfg.misNombres);
        return e && !e.problema && !detectarSensible({ de: otro.de, asunto: otro.asunto, texto: otro.todo }) ? e.subject + '\n' + e.snippet : '';
      }).filter(String);
      const r = llamarApi_(cfg, 'POST', '/v1/draft', { text: m.texto, context: contexto });
      hilo.createDraftReply(restaurar(r.draft, m.mapa));
      hilo.removeLabel(etiqueta);
      hechos++;
    });
    return hechos + ' borradores creados y ' + omitidos + ' omitidos por tener datos sensibles. Revísalos antes de enviar.';
  });
}

/** Menú de la hoja, asistente inicial y activadores. */

function onOpen() {
  const ui = SpreadsheetApp.getUi();
  ui.createMenu('Tamiz')
    .addItem('1. Preparar la hoja', 'prepararHoja')
    .addItem('2. Elegir remitentes protegidos', 'asistenteProtegidos')
    .addItem('3. Ejecutar ahora', 'ejecutarDesdeMenu')
    .addItem('4. Activar modo real', 'activarModoReal')
    .addSeparator()
    .addSubMenu(ui.createMenu('Categorías')
      .addItem('Analizar mi correo y sugerir categorías', 'analizarCorreo')
      .addItem('Aplicar las sugerencias', 'aplicarSugerencias')
      .addSeparator()
      .addItem('Usar un perfil listo', 'elegirPerfil')
      .addItem('Comprobar mis cambios', 'comprobarCategorias'))
    .addSubMenu(ui.createMenu('Limpiar y deshacer')
      .addItem('Limpiar el correo acumulado', 'iniciarAcumulado')
      .addItem('Detener la limpieza', 'detenerLimpieza')
      .addSeparator()
      .addItem('Deshacer la última ejecución', 'deshacerUltima')
      .addItem('Deshacer toda la última limpieza', 'deshacerLimpieza')
      .addItem('Volver a simulación', 'volverASimulacion'))
    .addSubMenu(ui.createMenu('Ejecución automática')
      .addItem('Activar cada hora', 'activarHorario')
      .addItem('Pausar', 'pausarHorario'))
    .addSeparator()
    .addItem('Conectar con el servicio', 'conectarServicio')
    .addItem('Crear borradores (etiqueta Tamiz/Responder)', 'crearBorradoresDesdeMenu')
    .addToUi();
}

function avisar_(texto) {
  SpreadsheetApp.getUi().alert('Tamiz', String(texto), SpreadsheetApp.getUi().ButtonSet.OK);
}

function confirmar_(texto) {
  const ui = SpreadsheetApp.getUi();
  return ui.alert('Tamiz', texto, ui.ButtonSet.YES_NO) === ui.Button.YES;
}

function prepararHoja() {
  const libro = SpreadsheetApp.getActive();
  const estrena = !libro.getSheetByName('Categorias') && !(libro.getSheetByName('Ejecuciones') && leerFilas_('Ejecuciones').length);
  Object.keys(HOJAS).forEach(hoja_);
  completarConfig_();
  usarCategorias_();
  // En una hoja que ya se usaba, las categorías se conservan sin preguntar.
  const perfil = estrena ? preguntarPerfil_() : '';
  if (perfil) ponerPerfil_(perfil);
  else alCambiarCategorias_();
  avisar_('Hoja lista' + (perfil ? ' con el perfil ' + PERFILES[perfil].nombre : '') + '. Revisa las pestañas Config y Categorias, y sigue con el paso 2.');
}

/** Remitentes más frecuentes de la bandeja, para decidir cuáles proteger. */
function contarRemitentes_(maximo) {
  const cuenta = {};
  GmailApp.getInboxThreads(0, maximo).forEach((h) => {
    const m = h.getMessages();
    const d = direccionDe(m[m.length - 1].getFrom());
    if (d) cuenta[d] = (cuenta[d] || 0) + 1;
  });
  return Object.keys(cuenta).map((d) => [d, cuenta[d]]).sort((a, b) => b[1] - a[1]);
}

function asistenteProtegidos() {
  const top = contarRemitentes_(200).slice(0, 25);
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Remitentes más frecuentes',
    top.map((x, i) => (i + 1) + '. ' + x[0] + ' (' + x[1] + ')').join('\n') +
    '\n\nEscribe los que nunca se deben archivar, separados por comas: el número de la lista, un correo o un dominio. Puedes dejarlo vacío.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const ya = leerFilas_('Protegidos').map((f) => String(f[0]).toLowerCase());
  const elegidos = leerElegidos_(r.getResponseText(), top.map((x) => x[0]));
  const nuevos = elegidos.validos.filter((x) => !ya.includes(x));
  agregarFilas_('Protegidos', nuevos.map((x) => [x, 'Elegido en el asistente']));
  PropertiesService.getScriptProperties().setProperty('ASISTENTE', 'listo');
  avisar_((nuevos.length ? 'Añadidos: ' + nuevos.join(', ') : 'No se añadió ninguno nuevo') + '.' +
    (elegidos.ignorados.length ? '\n\nNo entendí: ' + elegidos.ignorados.join(', ') + '.' : '') +
    '\n\nPuedes añadir más direcciones o dominios en la pestaña Protegidos.');
}

/** Acepta el número de la lista, una dirección o un dominio. */
function leerElegidos_(texto, lista) {
  const validos = [];
  const ignorados = [];
  String(texto || '').toLowerCase().split(/[\s,;]+/).filter(String).forEach((x) => {
    const limpio = x.replace(/^[<@]+|[>.]+$/g, '');
    const v = /^\d+$/.test(limpio) ? lista[Number(limpio) - 1] : /^([^\s@]+@)?[a-z0-9-]+(\.[a-z0-9-]+)+$/.test(limpio) ? limpio : '';
    if (!v) ignorados.push(x);
    else if (!validos.includes(v)) validos.push(v);
  });
  return { validos: validos, ignorados: ignorados };
}

function ejecutarDesdeMenu() {
  avisar_(ejecutar());
}

function activarModoReal() {
  if (PropertiesService.getScriptProperties().getProperty('ASISTENTE') !== 'listo') {
    return avisar_('Primero completa el paso 2: elegir remitentes protegidos.');
  }
  if (!leerFilas_('Simulacion').length) return avisar_('Primero ejecuta una simulación y revisa el resultado.');
  if (!confirmar_('Desde ahora Tamiz va a etiquetar y archivar correos. Nunca borra y se puede deshacer. ¿Activar?')) return;
  cambiarConfig_('MODO', 'real');
  avisar_('Modo real activo.');
}

function volverASimulacion() {
  cambiarConfig_('MODO', 'simulacion');
  detenerLimpieza_();
  avisar_('Tamiz vuelve a simular: no moverá nada.');
}

function iniciarAcumulado() {
  if (!leerConfig_().real) return avisar_('Activa primero el modo real.');
  const ui = SpreadsheetApp.getUi();
  const props = PropertiesService.getScriptProperties();
  const r = ui.prompt('Limpiar el correo acumulado',
    (props.getProperty('ACUMULADO') ? 'Ya hay una limpieza en curso: si aceptas, empieza una nueva.\n\n' : '') +
    '¿Cuántos correos de Recibidos quieres ordenar? Empieza por los más recientes que falten.\n\nEscribe un número, por ejemplo 200, o la palabra TODO.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return;
  const cantidad = leerCantidad_(r.getResponseText());
  if (cantidad === null) return avisar_('No empezó. Escribe un número mayor que cero o la palabra TODO.');
  const ocupado = conCandado_(() => {
    borrarActivadores_(['continuarLimpieza']);
    props.setProperty('ACUMULADO', JSON.stringify({ id: Utilities.getUuid(), antes: Math.floor(Date.now() / 1000), desde: 0, nuevos: 0, quedan: cantidad || undefined }));
    ScriptApp.newTrigger('continuarLimpieza').timeBased().everyMinutes(5).create();
  });
  if (ocupado) return avisar_(ocupado + ' Espera unos minutos y vuelve a intentarlo.');
  avisar_('La limpieza de ' + (cantidad ? cantidad + ' correos' : 'todo Recibidos') + ' empieza en unos 5 minutos y sigue sola hasta terminar. ' +
    'Puedes cerrar la hoja.\n\nEl avance está en la pestaña Ejecuciones y te llegará un correo al final.');
}

/** Un número, 0 para todo o null si no se entiende. */
function leerCantidad_(texto) {
  const t = normalizar(texto).trim();
  if (t === 'todo' || t === 'todos') return 0;
  const n = /^(\d+|\d{1,3}([.,]\d{3})+)$/.test(t) ? Number(t.replace(/[.,]/g, '')) : 0;
  return n > 0 ? n : null;
}

function detenerLimpieza() {
  const hechos = detenerLimpieza_();
  avisar_(hechos === null ? 'No hay ninguna limpieza en curso.' :
    'Limpieza detenida. Llevaba ' + hechos + ' correos. Si había un lote en marcha, termina ese y no sigue.');
}

function deshacerUltima() {
  const filas = leerFilas_('Registro').filter((f) => f[13] === 'aplicada' || f[13] === 'planeada');
  if (!filas.length) return avisar_('No hay nada que deshacer.');
  const run = filas[filas.length - 1][1];
  const n = filas.filter((f) => f[1] === run).length;
  if (!confirmar_('Se van a deshacer ' + n + ' cambios de la última ejecución. ¿Continuar?')) return;
  const r = conCandado_(() => {
    const s = deshacerEjecucion_(run);
    const cfg = leerConfig_();
    if (cfg.usarApi) {
      try { llamarApi_(cfg, 'POST', '/v1/sync/ack', { undone_runs: [run], corrections: [] }); } catch (e) { s.errores.push(e.message); }
    }
    return s;
  });
  avisar_(typeof r === 'string' ? r : r.hechos.length + ' cambios deshechos y ' + r.errores.length + ' errores.');
}

/** Deshace todos los lotes de la última limpieza, aunque hayan sido decenas de ejecuciones. */
function deshacerLimpieza() {
  const filas = leerFilas_('Registro').filter((f) => f[14] && (f[13] === 'aplicada' || f[13] === 'planeada'));
  if (!filas.length) return avisar_('No hay ninguna limpieza que deshacer.');
  const id = filas[filas.length - 1][14];
  const n = filas.filter((f) => f[14] === id).length;
  if (!confirmar_('Se van a deshacer los ' + n + ' cambios de la última limpieza: se quitan las etiquetas y lo archivado vuelve a Recibidos. ¿Continuar?')) return;
  const ocupado = conCandado_(() => {
    detenerLimpieza_();
    borrarActivadores_(['continuarDeshacer']);
    PropertiesService.getScriptProperties().setProperty('DESHACER_LIMPIEZA', id);
    ScriptApp.newTrigger('continuarDeshacer').timeBased().everyMinutes(5).create();
  });
  if (ocupado) return avisar_(ocupado + ' Espera unos minutos y vuelve a intentarlo.');
  const r = continuarDeshacer();
  if (typeof r === 'string') return avisar_('El deshacer empieza en unos 5 minutos y sigue solo hasta terminar.');
  avisar_(r.hechos.length + ' cambios deshechos y ' + r.errores.length + ' errores.' +
    (r.quedan ? ' Faltan ' + r.quedan + ': sigue solo cada 5 minutos y puedes cerrar la hoja.' : ''));
}

function pausarHorario() {
  borrarActivadores_(['ejecutar', 'enviarResumen']);
  detenerLimpieza_();
  avisar_('Ejecución automática en pausa.');
}

function borrarActivadores_(funciones) {
  ScriptApp.getProjectTriggers().forEach((t) => {
    if (funciones.includes(t.getHandlerFunction())) ScriptApp.deleteTrigger(t);
  });
}

function activarHorario() {
  borrarActivadores_(['ejecutar', 'enviarResumen']);
  ScriptApp.newTrigger('ejecutar').timeBased().everyHours(1).create();
  ScriptApp.newTrigger('enviarResumen').timeBased().everyDays(1).atHour(leerConfig_().horaResumen).create();
  avisar_('Tamiz se ejecutará cada hora y enviará el resumen diario.');
}

/** Código del panel: dirección, cuenta y clave en un solo texto. Devuelve null si no lo es. */
function leerCodigo_(texto) {
  const m = String(texto).trim().match(/^tamiz1\.([A-Za-z0-9+/=]+)$/);
  if (!m) return null;
  try {
    const d = JSON.parse(Utilities.newBlob(Utilities.base64Decode(m[1])).getDataAsString());
    return /^https:\/\/[a-z0-9.-]+(:\d+)?$/i.test(d.url) && /^[a-z0-9][a-z0-9_-]*$/.test(d.account) && String(d.secret).length >= 32 ? d : null;
  } catch (e) {
    return null;
  }
}

function conectarServicio() {
  const ui = SpreadsheetApp.getUi();
  const r = ui.prompt('Conectar con el servicio',
    'Pega el código de conexión que muestra el panel, en Cuentas. Si ya llenaste API_URL y CUENTA en Config, puedes pegar solo la clave.\n\n' +
    'La clave se guarda en las propiedades del script, no en la hoja.', ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return avisar_('No cambió nada.');
  const texto = r.getResponseText().trim();
  const codigo = leerCodigo_(texto);
  const clave = codigo ? codigo.secret : texto;
  if (texto.startsWith('tamiz1.') && !codigo) return avisar_('No se guardó: el código está incompleto. Cópialo otra vez con el botón del panel.');
  if (clave.length < 32) return avisar_('No se guardó: la clave debe tener al menos 32 caracteres.');
  const props = PropertiesService.getScriptProperties();
  const antes = {};
  const anterior = props.getProperty('API_CLAVE');
  props.setProperty('API_CLAVE', clave);
  if (codigo) {
    [['API_URL', codigo.url], ['CUENTA', codigo.account], ['USAR_API', 'SI']].forEach((x) => {
      const f = leerFilas_('Config').find((y) => String(y[0]).trim() === x[0]);
      antes[x[0]] = f ? f[1] : '';
      cambiarConfig_(x[0], x[1]);
    });
  }
  const cfg = leerConfig_();
  if (!cfg.usarApi) return avisar_('Clave guardada. Se comprobará cuando completes USAR_API, API_URL y CUENTA en la pestaña Config.');
  try {
    const s = llamarApi_(cfg, 'GET', '/v1/sync');
    enviarCategorias_(cfg, s.categories_version);
    avisar_('Conexión comprobada: el servicio reconoce la cuenta ' + cfg.cuenta + '.');
  } catch (e) {
    if (!e.claveRechazada) return avisar_('Se guardó, pero no se pudo comprobar. ' + e.message);
    if (anterior) props.setProperty('API_CLAVE', anterior);
    else props.deleteProperty('API_CLAVE');
    Object.keys(antes).forEach((k) => cambiarConfig_(k, antes[k]));
    avisar_('No se guardó. ' + e.message + ' Copia el código completo.');
  }
}

function crearBorradoresDesdeMenu() {
  avisar_(crearBorradores());
}
