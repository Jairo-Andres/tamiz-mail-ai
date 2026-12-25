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
