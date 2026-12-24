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
  'Yasmín Yeimy Yeison Yenny Yerson Yesenia Yesica Yesid Yineth Yurany Yurley Zoraida Zuleima Zulma').split(' ');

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
  'Vélez Vera Vergara Viáfara Villa Villalobos Villamizar Villegas Yepes Zambrano Zapata Zuluaga').split(' ');

// Lo que un aviso dice que hizo alguien: “Fulana Pérez te envió un mensaje”.
const HACE_ALGO = '(?:te (?:envi|invit|mencion|escrib|recomend|compart)|quiere (?:conectar|contactar)|reaccion|coment|public|nos (?:compart|recomend)|ha (?:enviad|publicad|compartid)|sent you|commented|reacted|wants to|invited you)';

const L = '\\p{L}';
const CAP = '\\p{Lu}[\\p{L}’\'-]+';
const APELLIDOS = '(?:[ \\t]+(?:(?:de|del|la|las|los|y)[ \\t]+){0,2}' + CAP + '){0,3}';

function escaparRegex_(t) {
  return String(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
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
  t = cambiar(t, /(?:US|COP|EUR|USD)? ?[$€] ?\d[\d.,]*|\b\d[\d.,]* ?(?:COP|USD|EUR|pesos)\b/g, 'MONTO');
  t = cambiar(t, /(?<!\d)(?:\+?\d{1,3}[ .-]?)?\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{2}[ .-]?\d{2}(?!\d)/g, 'TELEFONO');
  t = cambiar(t, /\d(?:[ .,/-]?\d){4,}/g, 'NUMERO');
  t = cambiar(t, /\b(?=[A-Z0-9-]*\d)(?=[A-Z0-9-]*[A-Z])[A-Z0-9][A-Z0-9-]{4,}[A-Z0-9]\b/g, 'CODIGO');

  const propios = (op.nombres || []).map((n) => String(n || '').trim()).filter((n) => n.length > 2);
  if (propios.length) {
    t = cambiar(t, new RegExp('(?<!' + L + ')(?:' + variantesNombre_(propios) + ')(?!' + L + ')', 'giu'), 'PERSONA');
  }
  // Nombre frecuente y hasta tres apellidos.
  t = cambiar(t, new RegExp('(?<!' + L + ')(?:' + variantesNombre_(NOMBRES) + ')(?!' + L + ')' + APELLIDOS, 'gu'), 'PERSONA');
  t = cambiar(t, new RegExp('(?<!' + L + ')(?:' + CAP + '[ \\t]+){1,3}(?:' + variantesNombre_(APELLIDOS_FRECUENTES) + ')(?!' + L + ')(?:[ \\t]+' + CAP + ')?', 'gu'), 'PERSONA');
  t = t.replace(new RegExp('(?<!' + L + ')(' + CAP + '(?:[ \\t]+' + CAP + '){1,3})(?=[ \\t]+' + HACE_ALGO + ')', 'gu'), (m) => poner('PERSONA', m));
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
