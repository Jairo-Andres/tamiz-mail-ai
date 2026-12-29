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

/** Igual, pero cada alternativa debe empezar una palabra. */
function palabra_(partes) {
  return new RegExp('\\b(?:' + partes.join('|') + ')');
}

// El correo trata de un empleo: una clínica o una EPS también contratan.
const TEMA_EMPLEO = /\bvacantes?\b|hoja de vida|proceso de seleccion|reclutador|(tu|su) (postulacion|candidatura)|\bte postulaste|prueba tecnica|(el|al) cargo (de|como)|entrevista (de trabajo|laboral|tecnica|con|para|virtual|presencial)|estamos contratando|examen(es)? (medicos? )?(de ingreso|ocupacional(es)?|preocupacional(es)?)|(your|job) application|we are hiring|job (offer|opening)/;
// Contenido para muchas personas: cursos, artículos, series y promociones.
const TEMA_GENERAL = /\b((?<!en )cursos?|diplomado|webinar|seminario|boletin|newsletter|articulos?|podcast|episodios?|temporada|capitulos?|inscribete|inscripciones|blog|consejos|tips|conferencia|charla|taller|clases? \d|aprende\w*|ruta de|desde cero|cupon|descuentos?|course|episode|article|discount|on sale|wishlist|plantillas|templates)\b|\d ?% (de |off)/;

const PARTE_CUERPO = '(?:mi|la|el|su|tu|los|las|my|his|her|your) (?:rodillas?|espalda|hombros?|cabeza|estomago|barriga|pecho|muelas?|dientes?|ojos?|oidos?|corazon|cadera|tobillo|muneca|brazo|pierna|pie|cuello|garganta|rinon(?:es)?|higado|pulmon(?:es)?|columna|huesos?|knees?|back|shoulder|head|stomach|chest|tooth|teeth|eyes?|ears?|hip|ankle|wrist|arm|leg|neck|throat|kidneys?|lungs?)\\b';
const LE_PASA = '(?:duele\\w*|dolia\\w*|doliendo|hinch\\w+|inflam\\w+|lesion\\w*|torci\\w*|rompi\\w*|quebr\\w+|sangr\\w+|infect\\w+|infeccion|operar\\w*|operacion|hurts?|hurting|swollen|sore|broken?|injur\\w+|twisted|bleeding|ach(?:es?|ing)|went out|gave out)\\b';

// Vocabulario médico que casi nunca aparece en otro tema. Empieza en límite de palabra: “fantasma” no es asma.
const SALUD_CLARA = palabra_([
  'epicrisis', 'ambulancia', 'quimio\\w*', 'cancer', 'tumor(es)?', 'vomit\\w+', 'diarrea', 'desmay\\w+', 'mareos?', 'fractur\\w+', 'esguince', 'covid', 'gripa', 'gripe', 'influenza', 'dengue', 'neumonia', 'asma', 'alergi\\w+', '\\bvih\\b', 'aborto', 'anticoncep\\w+', 'insulina', 'colicos?', 'menopausia',
  'discapacidad', 'autis\\w+', '\\btdah\\b', 'alzheimer', 'demencia', 'epilep\\w+', 'suicid\\w+', 'ataques? de panico', 'psicolog[oa]', 'psicoterap\\w+', 'rehabilitacion', 'alcoholicos', 'odontolog\\w+', 'optometr\\w+', 'audiolog\\w+', 'unidad de cuidados', '\\buci\\b', 'transplante', 'trasplante', 'puntos de sutura', 'sala de espera',
  '(poliza|seguro|plan) (\\w+ )?(de salud|medic\\w+|dental)', 'salud mental', 'historia medica', 'medico (de cabecera|tratante|general)', 'health (insurance|plan|claim)', 'mental health', 'ambulance', 'chemo\\w*', 'tumou?r', 'asthma', 'allerg(y|ies|ic)', 'concussion', 'sprain\\w*', 'emergency room', 'rehab', 'miscarriage', 'diabetes', 'insulin', 'the flu\\b', 'vomiting', 'therapist', 'physician', 'hospitali[sz]ed', 'diagnostics', 'hearing aids?', 'sick leave', 'incapacidad(es)? (medica|laboral|por|de \\d)', '(tu|la|mi|su) incapacidad\\b', 'ecografia', 'radiografia', 'resonancia (magnetica|de)', 'tomografia', 'mamografia', 'colonoscopia', 'endoscopia',
  'electrocardiograma', 'citologia', 'biopsia', 'hemograma', 'cuadro hematico', 'glicemia', 'trigliceridos', 'colesterol', 'tiroides', '(pre)?diabet\\w+', 'hipertension', 'migrana', 'antibiotico', 'nebuliza\\w+',
  'quimioterapia', 'radioterapia', 'fisioterapia', 'terapia (fisica|respiratoria|ocupacional|de lenguaje|psicologica)', 'prenatal', 'postoperatori\\w+', 'preoperatori\\w+', 'preanestesi\\w+', 'embarazo', 'embarazada',
  'endocrin\\w+', 'cardiolog\\w+', 'dermatolog\\w+', 'ginecolog\\w+', 'pediatr\\w+', 'neurolog\\w+', 'psiquiatr\\w+', 'ortopedi\\w+', 'urolog\\w+', 'oftalmolog\\w+', 'oncolog\\w+', 'gastroenterolog\\w+', 'otorrino\\w*', 'reumatolog\\w+', 'nutricionista',
  'ortodon\\w+', 'endodon\\w+', 'blanqueamiento dental', 'limpieza dental', 'muelas? del juicio', 'cita (medica|odontologica|psicologica|con (el |la |tu )?(dra?\\.?|doctora?|medic[oa]|especialista|psicolog[oa]|odontolog[oa]))\\b',
  '(me|lo|la|te) (van a operar|operan|operaron)', 'hospitalizad[oa]', 'cirugia', 'medicina prepagada', 'cuota moderadora', '(formula|orden) (medica|del? medicamento)', 'medicamentos? (formulad|recetad|pendiente|control)\\w*', 'en ayunas', 'dosis de refuerzo',
  '\\b(tu|la|segunda|proxima) (vacuna|dosis)\\b', 'toma de muestras?', '(remision|remitid[oa]) (a|al|con) (el |la )?(especialista|medic)',
  "doctor'?s (appointment|visit|note)", 'medical (appointment|record|result|leave|certificate|report)', '(lab|blood|biopsy) (test |work )?results?', 'blood (test|work|pressure|sugar)', 'prescription', 'dentist', 'dental (appointment|cleaning|exam)', 'therapy session',
  '(teeth|your) whitening', '(your|flu|booster) (shot|vaccine)', 'vaccination', 'surgery', 'pregnan\\w+', 'ultrasound', '\\bx-?rays?\\b', '\\bmri\\b', 'migraine', '(was|been|got) diagnosed', 'physical therapy', 'appointment with (your )?dr',
  // Partes del cuerpo con algo que les pasa, enfermedades, medicinas y recuperación.
  PARTE_CUERPO + ' (\\w+ ){0,6}' + LE_PASA, LE_PASA + ' (\\w+ ){0,2}' + PARTE_CUERPO,
  'neuropsicolog\\w+', 'geriatr\\w+', 'nauseas?\\b', 'vesicula', 'apendic\\w+', 'hernia\\b', 'chichon', 'anemia', 'bronquitis', 'sinusitis', 'gastritis', 'ulcera', 'artritis', 'lupus\\b', 'parkinson', 'infarto', 'convulsion\\w*', 'insomnio', 'posparto', 'sobriedad', 'marcapasos', 'quimica sanguinea',
  'pneumonia', 'bronchitis', 'arthritis', 'heart attack', 'seizures?\\b', 'stitches', 'inhaler', 'insomnia', 'postpartum', 'adhd\\b', 'panic attacks?', 'antidepres\\w+', 'sober\\b', 'chronic (pain|illness)', '(contact|prescription) lens\\w*', 'reorder your contacts', 'hearing test', 'medical (expenses|bills?|history)', 'sample (pickup|collection)', '(the|my|his|her) (scan|biopsy|bloodwork) (came|was|is|showed)', 'my gp\\b',
  'sertralina', 'fluoxetina', 'escitalopram', 'clonazepam', 'losartan\\w*', 'enalapril', 'metformina', 'ibuprofeno', 'acetaminofen', 'amoxicilina', 'omeprazol', 'levotiroxina', 'atorvastatina',
  'presion (alta|arterial)', '(subio|bajo) la presion', 'masa corporal', 'gastos medicos', 'estado de animo', 'cuestionario de animo', 'grupo sanguineo', '(donar|donante de|donacion de|banco de) sangre', 'muestra de (sangre|orina)', 'lentes (de contacto|formulados)', '(en|bajo|para) observacion (por|medica|en urgencias)', 'dad[oa] de alta', '(dias|semanas) de reposo', 'no (comas|coma|consumas) nada (despues|desde|antes)', 'ayuno de \\d+ horas',
  '(dias|semanas|meses|anos) sin (tomar|beber|fumar|consumir)\\b', "(haven'?t|have not) (touched|had) a (drink|cigarette)", '(semanas|meses) de (embarazo|gestacion)', '(primer|segundo|tercer) trimestre de embarazo',
]);
// Palabras de salud que solas pueden significar otra cosa: hacen falta dos distintas.
const SALUD_BASE = /\b(medic[oa]s?|doctora?|pacientes?|clinicas?|hospital\w*|enfermer[oa]s?|enferm(o|a|edad|edades)|sintomas?|fiebre|urgencias|ansiedad|depresion|terapias?|terapeuta|dra?|quirofano|tratamiento|medicamentos?|pastillas|eps|ips|salud|consultorio|dolor|jarabe|vacuna\w*|embaraz\w*|parto|sangre|doctor|patients?|clinic|symptoms?|fever|treatment|therap\w+|anxiety|depression|pain)\b/g;
const SALUD_APOYO = /\b(citas?|consultas?|sesion(es)?|examen(es)?|resultados?|formula\w*|orden(es)?|especialista|autorizacion|autorizad[oa]|procedimiento|control|laboratorio|copago|afiliacion|afiliad[oa]|recaida|recuperacion|dosis|reembolso|cuestionario|muestras?|preparacion|reposo|renovacion|frasco|\d+ ?mg|appointment|results?|dose|checkup|days off)\b/g;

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

// Un aviso automático sobre una cuenta: qué pasó y a qué parte del acceso. Solo cuenta si no lo escribe una persona.
const ACCESO = '(?:telefono|celular|numero de (?:telefono|celular)|correo|clave|pin|contrasena|usuario|acceso|dispositivos?|equipo|navegador|token|llave|phone(?: number)?|e-?mail(?: address)?|password|username|login|devices?|browser|passkey|access)';
const EVENTO_CUENTA = alguna_([
  '\\b(tu|su|your) (\\w+ ){0,2}' + ACCESO + ' (\\w+ ){0,3}(cambi\\w+|modific\\w+|actualiz\\w+|venc\\w+|expir\\w+|caduc\\w+|cread[oa]|quedo|elimin\\w+|desactiv\\w+|activad[oa]|vinculad[oa]|bloque\\w+|changed|updated|created|removed|linked|disabled|enabled|reset)\\b',
  '\\b(cambia(mos|ste|ron)|actualiza(mos|ste|ron)|agrega(mos|ste|ron)|elimina(mos|ste|ron)|quita(mos|ste|ron)|modifica(mos|ste|ron)|vincula(mos|ste|ron)|registra(mos|ste|ron)|autoriza(mos|ste|ron)|se (cambio|actualizo|agrego|anadio|elimino|quito|modifico|vinculo|registro|activo|autorizo)|(changed|added|removed|updated|linked|registered)) (\\w+ ){0,3}' + ACCESO + '\\b(?! (de|del) (la |el |tu )?(guia|pedido|factura|envio))',
  ACCESO + ' (institucional |de red |temporal )?(cread[oa]|activad[oa]|desactivad[oa]|restablecid[oa]|bloquead[oa]|vinculad[oa]|autorizad[oa])\\b', '(activad|vinculad|autorizad|registrad|abiert)[oa]s? en (otro|un nuevo|un) (celular|equipo|dispositivo|telefono|computador|navegador)',
  '\\b(alguien|otra persona|un (dispositivo|equipo|celular|computador)|some(one|body)( else)?|another (person|device)) (\\w+ ){0,5}(cuenta|acceso|sesion|entrar|account|access|password)\\b', '\\b(tu|su|your) (cuenta|account) (\\w+ ){0,3}(activa en|abierta en|usada (en|desde)|en uso|active (on|in)|open on|used (on|from))',
  '(eras|fuiste|eres) tu\\b', '(was|is) (this|that|it) you\\b', 'no (lo |la |los |las )?reconoce[sn]?\\b', "(don'?t|do not|didn'?t|did not) recogni[sz]e", 'if (this|it|that) (looks|seems|sounds) (wrong|unfamiliar|suspicious|odd)', "if you (didn'?t|did not) (perform|make|do|request|authorize|initiate|start|ask)",
  'signed (you|out) (\\w+ ){0,3}(out|devices|computers|sessions)', 'where you(.re| are) (signed|logged) in', '(cerramos|cerrar|cierra|cerraron) (\\w+ ){0,3}sesion(es)?\\b', '(data|security) (breach|incident)', '(filtracion|brecha|fuga) de (datos|seguridad)', 'incidente de seguridad', '(appeared|found|exposed) in a (\\w+ )?(leak|breach)', '(new|strong|different) password',
  'confirm\\w* (\\w+ ){0,5}correo (\\w+ ){0,3}(pertenece|es tuyo|sea tuyo|es suyo)', '(primera|nueva|clave o|usuario y) (contrasena|clave)', '(?<!wi-?fi )(clave|contrasena|password|usuario|username) (temporal |provisional |inicial |is |es )+', '(temporal|provisional|initial|temporary) (clave|contrasena|password|pin)', '\\bentra(r|s|ras)? con \\S+ y (la|tu|el)\\b',
  '(diste|dio|concedio|gave|granted|revoc\\w+|quitar?) (\\w+ ){0,3}(permisos?|acceso|access|permission)\\b', 'personal (access )?token', '(account|cuenta) (\\w+ ){0,3}(reactivat\\w+|reactivad\\w+|recovered|recuperad\\w+|compromised|comprometid\\w+|hacked|hackead\\w+|deleted|closed)', '(freeze|lock|congela\\w*|bloquea) (your|tu|su|the|la) (account|cuenta)', 'withdrawal address', '(link|enlace) (\\w+ ){0,2}(works|sirve|funciona|vale) (solo |only )?(once|una (sola )?vez)', '(cedula|firma|identidad) digital (\\w+ ){0,3}(activ|registr|cambi|venc)\\w+', 'recuperar (el|tu|su) (acceso|usuario|cuenta)',
]);

/** Un código para entrar: la palabra, el código cerca y una pista de que es de un solo uso. */
function traeCodigoDeAcceso_(texto) {
  if (/descuento|cupon|promocion|discount|promo code|\bguia\b|\breservas?\b|reservation|booking|itinerary|check-?in|vuelo|flight|your stay|codigo (postal|promocional|del curso|de vestimenta)|door code/.test(texto)) return false;
  return /\b(codigos?|code|pin|clave|digita|ingresa|introduce|escribe|usa|enter|use)\b[^\n]{0,60}?\b(\d{4,8}|\d{3}[ -]\d{3}|(?=[a-z]*\d)(?=\d*[a-z])[a-z\d]{5,8})\b/.test(texto) &&
    /verific|confirm|acced|acceso|ingres[ao]r?\b|iniciar|entrar|log ?in|sign|una sola vez|un solo uso|(vence|expira|caduca|valido) (en|por) \d+ (min|seg|hora)|expires? in|valid for|no lo compartas|never share|do not share/.test(texto);
}

/** Un asunto que solo es un número, o un aviso muy corto con la palabra código y uno. */
function traeCodigoCorto_(correo, texto) {
  if (/^\W*\d{4,8}\W*$/.test(String(correo.asunto || ''))) return true;
  return texto.length < 220 && /\b(codigo|code|clave|pin|passcode)\b/.test(texto) && /\b\d{4,8}\b|\b\d{3}[ -]\d{3}\b/.test(texto) &&
    !/descuento|cupon|promo|gratis|\bguia\b|pedido|envio|entrega|paquete|reserva|reservation|booking|vuelo|flight|order|delivery|puerta|door|postal|estudiante|curso|invitad|confirmation number|your stay|\bhost\b|check-?in|itinerar|boleta|taquilla|referencia|factura/.test(texto);
}

// Lo que alguien cuenta en confianza, aunque no nombre una enfermedad. Solo cuenta si lo escribe una persona.
const INTIMO = alguna_([
  '\\bentre (nosotros|los dos|tu y yo)\\b', 'no (le|se lo|lo|les) (digas|cuentes|comentes|menciones|diga|cuente|comente)\\b', 'no le (cuento|he contado|he dicho) a nadie', 'ni una palabra', '(guard\\w+|es un) (el |un )?secreto', 'between (us|you and me)', "(don'?t|do not|please don'?t) (tell|mention)", 'keep (it|this|that) (\\w+ )?(private|quiet|to yourself|between)', "(rather|prefer) (\\w+ ){1,4}(didn'?t|not) (know|get|hear)", "(haven'?t|have not) told", 'in confidence\\b',
  '\\b(no|casi no) (estoy |he |puedo |logro )?(duermo|durmiendo|dormido|dormir|como ni|comiendo|me levanto|levantarme)\\b', '\\bllor(ar|ando|e|o)\\b', 'ganas de (nada|llorar|vivir)', '(he estado|estoy|sigo|ando) (muy |bastante |re)?(mal|triste|deprimid\\w|angustiad\\w|quemad\\w)\\b', '(buscando|busque|pedi|necesito) ayuda (profesional)?(\\.|$)', "(can'?t|not|haven'?t been) (sleep\\w*|eat\\w*|coping|cope)\\b", '\\b(crying|struggling|falling apart|burn(ed|t) out|breakdown)\\b', '(rough|hard|difficult) (patch|time|few (weeks|months))',
  '(out|off|away) for (a few|the next|several|two|three|\\d+) (days|weeks|months)', 'taking (some |a few )?(time|leave|days|weeks)( off)?\\b', 'going under\\b', 'needs? to come out', 'found (something|a lump)', '(dias|semanas) (\\w+ )?(quiet[oa]|en cama|incapacitad[oa])', '\\b(en cama|in bed|under the weather|feeling (sick|ill|unwell)|is (sick|ill))\\b', '\\b(se cayo|me cai|lo atropell\\w+|tuv\\w+ un accidente)\\b', '(lo|la|me) (tienen|tuvieron|dejaron|internaron) en (observacion|la clinica|el hospital|urgencias)', '(sending|sent|send) (him|her|me|them) home', 'came back (clear|positive|negative)', '\\b(ve|oye|escucha|respira|camina) (muy )?(mal|poco)\\b', 'no (ve|oye|escucha|respira|camina) bien', '(arruga|entrecierra) los ojos',
  '\\b(the|a|our) baby\\b', 'esperando (un |una |a (mi|nuestr[oa]) )?(bebe|hij[oa])', 'vas a ser (tio|tia|abuel[oa]|papa|mama)', "(i'?m|we'?re|she'?s) (expecting|pregnant)", 'desde que (terminamos|nos separamos|se fue|murio|fallecio)', '\\b(divorci\\w+|divorce|custodia de|duelo por|fallecio|passed away|funeral|velorio)\\b', 'viol(encia|acion|o|aron) (intrafamiliar|domestica|sexual)', '(me|nos) (acoso|acosa|amenaz\\w+)', 'domestic violence', '(sexual|workplace) harassment',
]);

/** Lo firma una persona, no un sistema ni un área: “Ana Ruiz <aruiz@empresa>”, pero no “Ventas” ni “no-reply”. */
function escribePersona_(correo) {
  const usuario = direccionDe(correo.de).split('@')[0];
  if (/^(no-?_?(reply|responder?)|do-?not-?reply|automated|info|hola|hello|ventas|contacto|notif\w*|alert\w*|soporte|support|citas|reservas|admin\w*|tienda|news\w*|boletin\w*|promo\w*|ofertas|marketing|pedidos|factura\w*|billing|pagos|cobros|cartera|team|equipo|mailer|servicio\w*|jobs?\w*|digest|deals)\b/.test(usuario)) return false;
  // “Bolsa de empleo” o “Cartera” son áreas, aunque la dirección repita su nombre.
  if (/^["']?[^<]*\b(empleos?|vacantes|talento|seleccion|recursos humanos|gestion humana|rrhh|cartera|cobros|pagos|facturacion|administracion|ventas|soporte|registro|notificaciones|tienda|servicio)\b[^<]*</.test(normalizar(correo.de))) return false;
  return nombreRemitente(correo.de).length > 0 || /^["']?(tia|tio|mama|papa|abuel[oa]|don|dona|prof[ea]?\w*|vecin[oa]|prim[oa])\b/.test(normalizar(correo.de));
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
      'mutualser.com', 'capitalsalud.gov.co', 'profamilia.org.co', 'cruzverde.com.co', 'larebajavirtual.com', 'idime.com.co', 'colcan.com', 'doctoralia.co', 'keralty.com', 'cigna.com', 'cafam.com.co', 'sura.com.co', 'coomeva.com.co', 'cafesalud.com.co',
      'synlab.co', 'saviasaludeps.com', 'emssanar.org.co', 'asmetsalud.com', 'drogueriascolsubsidio.com', 'bupasalud.com', 'teladoc.com'],
    remitente: /\b(eps|ips|laboratorio clinico|hospital\w*|clinica|psicolog\w+|psic\.|odonto\w+|dental|dentist\w*|optica|optometr\w+|drogueria\w*|farmacia\w*|vacuna\w*|medic[oa]s?|centro medico|medicina prepagada|pediatr\w+|fisio\w*|dermat\w+|ginecol\w+|cardio\w+|oncolog\w+|radiolog\w+|imagenes diagnosticas|consultorio(?! (juridic|contable))|terapias?|medical|clinic|pharmacy|diagnostic\w*|dental|therapy|wellness center|enfermeria|centro de imagenes|banco de sangre|bienestar integral|nutricion\w*|geriatr\w+|(?<!seguridad y )salud(?! (en el trabajo|ocupacional|financiera)))\b/,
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
    probable: (t, correo) => SEGURIDAD_PROBABLE.test(t) || traeCodigoDeAcceso_(t) || (!escribePersona_(correo) && (EVENTO_CUENTA.test(t) || traeCodigoCorto_(correo, t))),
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
    // Va de última: si además habla de salud o de una cuenta, gana esa categoría.
    probable: (t, correo) => INTIMO.test(t) && escribePersona_(correo),
    motivoProbable: 'Parece un asunto íntimo',
    texto: /(cedula|documento de identidad|pasaporte|tarjeta de identidad)[^.\n]{0,40}\d[\d. -]{5,}|(foto|copia|fotocopia|escaneo) de (tu|la|su) (cedula|pasaporte|documento)/,
  },
];

/** Devuelve {category, reason, source:'sensible'} o null. */
function detectarSensible(correo) {
  const texto = normalizar(correo.asunto + ' \n ' + correo.texto);
  const remitente = normalizar(correo.de);
  const dominio = correo.dominio || dominioDe(correo.de);
  const inicio = texto.slice(0, 1500);
  const temaEmpleo = TEMA_EMPLEO.test(inicio);
  const empleo = PORTALES_EMPLEO.some((d) => coincideDominio(dominio, d)) || temaEmpleo;
  // Una palabra suelta como “taller” no basta en el cuerpo; en el asunto o el remitente, sí.
  const general = TEMA_GENERAL.test(normalizar(correo.asunto)) || /\b(boletin(es)?|newsletter|noticias|news|promociones|marketing)\b/.test(remitente) ||
    distintas_(inicio, new RegExp(TEMA_GENERAL.source, 'g')).size > 1;
  for (const s of SENSIBLES) {
    // Un portal de empleo también avisa de cambios en la cuenta: ahí el dominio no descarta la seguridad.
    const ajeno = general || (s.categoria === 'seguridad_cuentas' ? temaEmpleo : empleo);
    // Una clínica que contrata no convierte la vacante en un correo de salud.
    const porRemitente = s.dominios.some((d) => coincideDominio(dominio, d)) || !!(s.remitente && s.remitente.test(remitente));
    const seguro = (porRemitente && !(empleo && s.categoria === 'salud')) || s.texto.test(texto);
    if (seguro || (s.clara && !ajeno && s.clara.test(inicio)) || (s.probable && !ajeno && s.probable(inicio, correo))) {
      // Lo sensible no sale de Google aunque su categoría esté desactivada.
      return { category: categoriaActiva(s.categoria) ? s.categoria : 'por_revisar', reason: (!seguro && s.motivoProbable) || s.motivo, source: 'sensible' };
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

// Plataformas con las que las empresas llevan sus procesos de selección.
const PLATAFORMAS_SELECCION = [
  'greenhouse.io', 'lever.co', 'myworkday.com', 'myworkdayjobs.com', 'ashbyhq.com', 'smartrecruiters.com', 'teamtailor-mail.com', 'teamtailor.com', 'workable.com',
  'hackerrankforwork.com', 'codility.com', 'testgorilla.com', 'breezy.hr', 'recruitee.com', 'bamboohr.com', 'icims.com', 'jobvite.com', 'successfactors.com', 'taleo.net',
];

// Contexto de empleo: por sí solo no decide nada, pero hace creíble una frase de proceso.
const CONTEXTO_EMPLEO = /\b(vacantes?|cargo|empleo|candidat\w+|postula\w+|proceso|reclut\w+|seleccion|hoja de vida|\bcv\b|curriculum|perfil|salari\w+|contrat\w+|entrevista|rol de|solicitud|interview|position|role|job|application|applying|candidate|hiring|recruit\w+|resume|salary|offer letter|assessment|take-home|onsite|ingenier[oa]|desarrollador\w*|analista|developer|engineer)\b/;
const REMITENTE_EMPLEO = /\b(talento|seleccion|reclutamiento|rrhh|gh|recursos humanos|gestion humana|contratacion|people|careers?|hiring|recruit\w*|talent|empleos?|vacantes|jobs?)\b/;

// Pasos de un proceso que SENAL_FUERTE no cubre. Solo valen con contexto de empleo.
const PASO_DE_PROCESO = alguna_([
  'resultado (de|del) (tu |su )?proceso', '(avanzar|continuar|seguir)\\w* con (otr[ao]s?|un[ao]) (perfil|persona|candidat\\w+)', 'con otro perfil', 'filled (this|the) (position|role)', '(position|role) has been filled', 'super(aste|o) la', 'pas(aste|o) a la', '(primera|segunda|tercera|ultima) (etapa|fase|ronda)', '(continuidad|continuar|avanz\\w+) en (el|tu|nuestro) proceso',
  'videollamada', 'test invitation', '(coding|take-home|technical) (exercise|feedback|task|challenge)', 'take-home', 'reto tecnico', 'examen (medico )?de ingreso', '(documentos|papeles) (de|para) (ingreso|la contratacion|continuar|tu contrat\\w+)', '(firmar|firma de) (tu |el )?contrato', 'sign (the|your) contract', 'primer dia', 'te recomendaron para', 'compartio tu (hoja de vida|perfil|cv)', 'pas(e|aron|o) tu contacto',
  'notice period', '(expected|desired) salary', '(empleador|empresa) (te )?(respondio|quiere contact|quiere hablar)\\w*', 'revis\\w+ (tu|su) (cv|hoja de vida|perfil|curriculum)', 'has a question for you', 'onsite', 'hiring team', '(quiere|quieren|queremos|quisiera) (conversar|hablar|contactar|conocer)\\w*', 'sigues en (carrera|el proceso)', 'interview (slot|schedule|invite)', '(additional|more) information about your', 'conversacion inicial', 'te citamos', 'confirmar si puedes asistir', 'vi tu (perfil|experiencia)', 'next (step|round)', 'complete your application',
  '(complete|answer|fill) (\\w+ ){0,4}(questionnaire|assessment|test|survey)', 'propuesta que te envie', '(we would|we.?d|would) (like|love) to (meet|talk|speak|interview)',
]);

// Una confirmación automática solo da las gracias. Si además pide, avisa o rechaza algo, no se archiva.
const NO_ES_CONFIRMACION = /unfortunately|lamentabl|desafortunad|otro perfil|otra persona|otros candidat|cubiert|filled|\bnot (be |been )?(mov|select|proceed)|no (fuiste|has sido|continu|seguir)|complet(e|a|ar) |required|requerid|requer|pendiente|falta|siguiente|next step|please (?!do not reply|don.?t reply|note)|\bantes del?\b|\bbefore\b|\bby (mon|tue|wed|thu|fri|sat|sun|tomorrow)|\bprueba\b|assessment|questionnaire|cuestionario|agenda|schedul|llama|\bcall\b|disponib|availab|entrevist|interview|(?<!no )\bresponde\b|adjunt|attach|documentos|\?/;

// Lo que pide atención en cualquier correo: con una de estas señales, ninguna regla de publicidad archiva.
const PIDE_ALGO = /\b(vence\w*|vencid\w+|vencimiento|factura\w*|invoice|saldo|deuda|mora|por pagar|pagar|\bpago\b|payment|suspen\w+|corte|firma(r|s)?|confirma(r|s|me|nos)?|confirm|respond\w*|reply|solicitud|request|documentos?|contrato|contract|multa|reembolso|refund|cita|appointment|reserva\w*|booking|itinerar\w+|(tu|su|your) (vuelo|flight|pedido|order|envio|viaje|trip|entrega|paquete|entrevista|interview|matricula|cuenta|account|clase|tarea)|cancelad\w+|cancela(mos|ste)|cancell?ed|cambi(o|aron) (en|de) (tu|su|hora|fecha|condiciones|tarifas?)|aplaz\w+|reprogram\w+|citacion|convocatoria|urgente|urgent|necesit\w+ (saber|que)|\bfirme|garantia|warranty|terminos y condiciones|terms of service|politica de)\b/;

// Publicidad inconfundible, y remitentes que la envían.
const OFERTA_CLARA = /\d ?% ?(de |off|menos|dto)|\b\d ?x ?\d\b|lleva \d+ (y )?paga|(desde|from|por solo) (cop ?|usd ?|us)?\$|\bcupon(es)?\b|codigo de descuento|\bdescuentos?\b|mitad de precio|on sale|\bdeals?\b|ultim[ao]s (cupos|horas|unidades)|rebajas?|black friday|cyber (monday|lunes)|\bcompra (ya|hoy|ahora|tus?)\b|shop now|envio gratis|free shipping|gratis (por|durante) (un|\d)|prueba (\w+ )?(gratis|\d+ dias)|free trial|nueva coleccion|new collection|coleccion|estrenos|puntos dobles|precios? especial\w*|date de baja|unsubscribe/;
const REMITENTE_PUBLICIDAD = /<(news|newsletters?|deals?|offers?|promo\w*|ofertas?|marketing|mercadeo|novedades|boletin\w*|digest|campaigns?|publicidad|email)@|@(news|e?mail|em|engage|promo\w*|marketing|novedades|boletin|go|info|deals|offers|campaigns?|newsletter)\.[\w-]+\.\w+/;
const ES_BOLETIN = /\b(newsletter|boletin|digest|resumen semanal|weekly|daily brief|lecturas? recomendadas?|top reads|historias (para ti|de la semana)|mejores respuestas|edicion (n|#|\d)|esta semana en|this week)\b/;

/** Correo automático que alguien confirma haber recibido una candidatura, sin nada pendiente. */
const CONFIRMA_POSTULACION = /(gracias por (postular\w*|aplicar|tu (postulacion|candidatura|aplicacion|interes en (trabajar|unirte|hacer parte)))|(recibimos|hemos recibido|recibida?) (\w+ )?(tu|su) (hoja de vida|postulacion|candidatura|aplicacion|solicitud de empleo|cv)|confirmacion de (tu |su )?(postulacion|candidatura)|(thanks|thank you) for (applying|your application|submitting your application)|(got|received) your application|application (has been |was )?(successfully )?(submitted|received|sent)|indeed application)/;

const LISTA_DE_VACANTES = alguna_([
  '\\b\\d+ (\\w+ ){0,2}(empleos?|vacantes?|jobs?|openings|ofertas de (empleo|trabajo))\\b', '\\b\\d+ trabajos? (\\w+ )?(remotos?|para tu perfil|nuevos?)', '(vacantes?|empleos?|ofertas de (empleo|trabajo)|jobs?) (\\w+ ){0,2}(de la semana|del dia|vigentes|que coinciden|para (ti|tu perfil)|for you|matching|nuev[ao]s|recomendad\\w+|similares)', '(boletin|resumen|listado?) (\\w+ )?de (vacantes|empleos?|ofertas laborales)', '(otros|mas|more|other) (\\w+ )?(empleos|vacantes|jobs)', '(tu |your |job |empleo )alert[a]?\\b.{0,40}(:|empleo|job|vacante|desarrollador|analista|ingenier)', 'alerta de (empleo|vacantes|trabajo)', 'new (\\w+ )?(jobs|openings)', '\\b(roles|jobs|vacantes|empleos) (near|in|en|cerca)\\b',
]);
const CONFIRMA_LISTA = /empleos?|vacantes?|jobs?|openings|trabajos? remotos?|ofertas laborales/;

const TERMINO_ESTUDIO = alguna_([
  '\\b(tu|su|your) (tarea|diploma|matricula|grado|certificado de (notas|estudios?)|curso|grupo [a-z]\\d|homework|assignment|coursework|tesis|ensayo|anteproyecto)\\b', '\\bmatriculas? (\\d{4}|ordinaria|extraordinaria|academica|abiert\\w+)', 'nota final', '\\bparcial de\\b', '\\bassignment\\b', 'acta de grado', 'carta de recomendacion', 'clases (empiezan|comienzan|inician)', '(no hay|cancelada la|proxima) clase', 'programa de formacion', 'horario (de|del) (tu |su )?(curso|clases?|semestre)', 'semana \\d+ del curso', '(week|module) \\d+ ', '(posgrado|maestria|doctorado|pregrado|scholarship|becas?)\\b', 'aula virtual', 'conversation class', 'icfes|saber (pro|11)', 'certificate is (ready|waiting|now)', 'certificado (del curso|esta listo)',
]);
const TERMINO_COBRO = alguna_([
  'factura (electronica|de|movil|por)', 'cuentas? de cobro', '\\b(tu|su|el) (canon|arriendo|factura|recibo|saldo)\\b', 'recordatorio de (pago|arriendo)', 'cuota de (administracion|\\w+bre|enero|febrero|marzo|abril|mayo|junio|julio|agosto)', 'medio de pago', 'metodo de pago', 'payment (failed|received|due|method|confirmation|declined)', 'process your payment', '\\b(your|the) (invoice|receipt|bill|subscription (renews|payment))\\b', 'no pudimos cobrar', 'servicio (vence|sera suspendido)', '(se corta|corte) (\\w+ ){0,3}(por )?falta de pago', '(devolucion|reembolso) (aprobad|realizad|en proceso)\\w*', 'reintegr(amos|o)', 'figura un saldo', 'valor (a pagar|de la administracion|total)', 'soporte de pago', 'cotizacion',
]);
const TERMINO_ENVIO = alguna_([
  '\\b(tu|su) (envio|paquete|guia|compra|orden)\\b', '\\b(your|the) (order|package|parcel|shipment)\\b', '\\bva en camino\\b', '(numero de|la|con la) guia\\b', '(preparamos|despachamos|enviamos|entregamos) (tu|su|la|el)\\b', '(it|has|been) (ships|shipped|dispatched|delivered)', 'transportadora', 'mensajero (pasara|llega|va)', 'rastre\\w+', 'programa(r)? una nueva (visita|entrega)',
]);
const TERMINO_VIAJE = /\b(tu|su|your) (vuelo|flight|itinerar\w+|pasaje|tiquete|reserva|booking|stay|trip|viaje|estadia|hospedaje)\b|check-?in\b|pase de abordar|boarding pass|tiquete [\w ]+ - |numero de confirmacion|confirmation number|tu(s)? boletas?|(cambio|retraso) (en|de) (tu |su )?vuelo/;
const TERMINO_TRAMITE = /\b(rut|traspaso|registro civil|notaria|declaracion de renta|impuesto (predial|vehicular|de renta)|radicad[oa]|expediente|soat|tecnomecanica|camara de comercio|poliza (de|del) (vehiculo|hogar|auto)|cedula|pasaporte|visa|comparendo|curaduria|certificado (tributario|de tradicion))\b/;
const TERMINO_REUNION = /\b(invitacion:|invitation:|reunion (de|del|el|con|semanal)|meeting (invite|notes|with)|acta de (la )?reunion|actas? de|google meet|zoom meeting|unete (con|a la reunion)|agenda de la reunion|minutes)\b/;
const TERMINO_SERVICIO = /\b(energia|electric\w+|acueducto|agua|gas natural|internet|movil|celular|telefonia|television|arriendo|canon|administracion|plan pospago|linea|hogar)\b/;

/**
 * Cada regla puede pedir: dominios, remitentes (direcciones), remitente (patrón), asunto, texto (asunto y
 * comienzo del cuerpo) y automatico (no lo escribe una persona). salvo la anula. categoria puede ser una
 * lista: se usa la primera que la cuenta tenga activa, así una factura de luz cae en “Facturas y servicios”
 * si existe y, si no, en “Pagos y compras”.
 */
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
  { id: 'proceso', excepto: PORTALES_EMPLEO, asunto: /\bentrevista\b|prueba tecnica|technical interview/, sinPublicidad: true, salvo: ES_BOLETIN, categoria: 'proceso_activo', motivo: 'Entrevista o prueba técnica' },
  // Los procesos van antes que todo lo que archiva.
  { id: 'proceso-paso', cumple: esPasoDeProceso, categoria: 'proceso_activo', motivo: 'Avance de un proceso de selección' },
  { id: 'postulacion-confirmada', automatico: true, texto: CONFIRMA_POSTULACION, salvo: NO_ES_CONFIRMACION, categoria: 'postulaciones_enviadas', motivo: 'Confirmación automática de una postulación' },
  { id: 'lista-vacantes', automatico: true, asunto: LISTA_DE_VACANTES, texto: CONFIRMA_LISTA, salvo: /entrevist|interview|preselecc|\btu (postulacion|candidatura|solicitud)\b|your application/, categoria: 'alertas_empleo', motivo: 'Lista automática de vacantes' },
  { id: 'viaje', automatico: true, texto: TERMINO_VIAJE, salvo: OFERTA_CLARA, categoria: 'viajes_eventos', motivo: 'Reserva o viaje' },
  { id: 'servicio', automatico: true, texto: TERMINO_COBRO, ademas: TERMINO_SERVICIO, salvo: TERMINO_VIAJE, categoria: ['facturas_servicios', 'pagos_compras'], motivo: 'Cobro de un servicio' },
  { id: 'cobro', automatico: true, texto: TERMINO_COBRO, salvo: TERMINO_VIAJE, categoria: 'pagos_compras', motivo: 'Cobro, recibo o devolución' },
  { id: 'envio', automatico: true, texto: TERMINO_ENVIO, salvo: OFERTA_CLARA, categoria: ['compras_envios', 'pagos_compras'], motivo: 'Envío o entrega de una compra' },
  { id: 'reunion', texto: TERMINO_REUNION, salvo: OFERTA_CLARA, categoria: 'reuniones', motivo: 'Reunión o agenda' },
  { id: 'estudio', texto: TERMINO_ESTUDIO, salvo: OFERTA_CLARA, categoria: ['clases_entregas', 'estudio_becas'], motivo: 'Clases, notas o trámites de estudio' },
  { id: 'tramite', automatico: true, texto: TERMINO_TRAMITE, salvo: OFERTA_CLARA, categoria: 'tramites_documentos', motivo: 'Trámite o documento' },
  // Solo llegan aquí los que no piden nada. Hacen falta dos señales.
  { id: 'boletin', automatico: true, cumple: esBoletin, salvo: PIDE_ALGO, categoria: ['boletines', 'promociones_redes'], motivo: 'Boletín o resumen de contenido' },
  { id: 'linkedin-publicidad', dominios: ['linkedin.com'], remitente: /<(linkedin|news|editors?[\w-]*|premium|updates?[\w-]*|marketing)@/, salvo: PIDE_ALGO, categoria: 'promociones_redes', motivo: 'Publicidad o lecturas de LinkedIn' },
  { id: 'publicidad', automatico: true, cumple: esPublicidad, salvo: PIDE_ALGO, categoria: 'promociones_redes', motivo: 'Publicidad' },
];

function esPasoDeProceso(correo, texto, remitente) {
  if (SOLO_ALERTAS.includes(direccionDe(correo.de)) || OFERTA_CLARA.test(texto) || TEMA_GENERAL.test(normalizar(correo.asunto)) || ENCUESTA_COMPUTRABAJO.test(texto) ||
    /\bbecas?\b|scholarship/.test(texto)) return false;
  const dominio = correo.dominio || dominioDe(correo.de);
  // En LinkedIn también venden cosas: el portal solo no basta, la plataforma de selección sí.
  const plataforma = PLATAFORMAS_SELECCION.some((d) => coincideDominio(dominio, d));
  if (!plataforma && !REMITENTE_EMPLEO.test(remitente) && !CONTEXTO_EMPLEO.test(texto)) return false;
  return SENAL_FUERTE.test(texto) || PASO_DE_PROCESO.test(texto);
}

const LECTURAS = ['medium.com', 'quora.com', 'substack.com'];

function esBoletin(correo, texto, remitente) {
  return LECTURAS.some((d) => coincideDominio(correo.dominio || dominioDe(correo.de), d)) ||
    (ES_BOLETIN.test(texto) && (REMITENTE_PUBLICIDAD.test(remitente) || /unsubscribe|date de baja|cancelar suscripcion/.test(texto)));
}

function esPublicidad(correo, texto, remitente) {
  const oferta = new Set(texto.match(new RegExp(OFERTA_CLARA.source, 'g')) || []).size;
  // Una sola señal no archiva: “descuento” también aparece en una nómina o en un contrato.
  return oferta > 1 || (oferta > 0 && REMITENTE_PUBLICIDAD.test(remitente));
}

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
    if (c.archivar && pideAtencion) return reglaDeProceso_(correo);
    return { category: r.category, reason: 'Regla propia', source: 'regla', rule: String(r.id || '') };
  }
  const remitente = normalizar(correo.de);
  const comienzo = asunto + ' \n ' + normalizar(String(correo.texto || '').slice(0, 1500));
  let persona = null; // Se calcula solo si una regla lo necesita.
  for (const r of REGLAS) {
    const c = [].concat(r.categoria).map(categoriaActiva).find(Boolean);
    if (!c) continue; // Esta cuenta no usa esa categoría: decide la IA con las que sí tiene.
    if (r.dominios && !r.dominios.some((d) => coincideDominio(dominio, d))) continue;
    if (r.remitentes && !r.remitentes.includes(direccionDe(correo.de))) continue;
    if (r.excepto && r.excepto.some((d) => coincideDominio(dominio, d))) continue;
    if (r.asunto && !r.asunto.test(asunto)) continue;
    if (r.sinPublicidad && PUBLICIDAD.test(texto)) continue;
    if (r.remitente && !r.remitente.test(remitente)) continue;
    if (r.texto && !r.texto.test(comienzo)) continue;
    if (r.ademas && !r.ademas.test(comienzo)) continue;
    // La excepción mira todo el correo: lo importante puede venir al final.
    if (r.salvo && r.salvo.test(texto)) continue;
    if (r.cumple && !r.cumple(correo, comienzo, remitente)) continue;
    if (r.automatico) {
      if (persona === null) persona = escribePersona_(correo) || mensajePersonal(correo);
      if (persona) continue;
    }
    if (c.archivar && pideAtencion) return reglaDeProceso_(correo);
    return { category: c.id, reason: r.motivo, source: 'regla', rule: r.id };
  }
  return null;
}

/** Una regla quería archivar algo que parece un proceso: o es un proceso claro, o decide la IA. */
function reglaDeProceso_(correo) {
  const texto = normalizar(correo.asunto) + ' \n ' + normalizar(String(correo.texto || '').slice(0, 1500));
  return categoriaActiva('proceso_activo') && esPasoDeProceso(correo, texto, normalizar(correo.de)) ?
    { category: 'proceso_activo', reason: 'Avance de un proceso de selección', source: 'regla', rule: 'proceso-paso' } : null;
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
