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
  'Scott Sebastian Sergei Shakira Sheila Sigurd Simon Sindy Sonja Stan Steve Suresh Suzanne Sylvia Takeshi Tariq Tatyana Ted Tim Tina Tobias Tom Tony Toño Trevor Uma Ute Victoria Vikram Vincent Vinicius Wade Walid Waleska Wendell Wilhelm Yair Yasmin Yasmina Yeray Yesica Yoko Yolande Yosef Youssef Yusuf Zara Zeynep Zuly').split(' ').filter((n) => !['Mira', 'Bienvenido', 'Segundo'].includes(n)); // También son palabras corrientes.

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
const HACE_PERSONA = 'necesita|dice|dijo|quiere|manda|mandó|dejó|pregunta|pregunt[oó]|viene|vino|está|llegó|pasó|pidi[oó]|cree|cumple|sigue|aprob[oó]|agreg[oó]|added|says|said|left|gave|wants|needs|asked|is|was|has|will|sent|and I|y yo';
const NO_ES_NOMBRE = /^(todo|nada|nadie|alguien|esto|esta|este|eso|esa|ese|ella|usted|quien|que|como|donde|cuando|aqui|ahora|hoy|ayer|manana|ya|si|no|tambien|solo|aun|todavia|siempre|falta|there|this|that|it|he|she|they|we|you|what|who|which|where|when|here|now|today|everyone|someone|nobody|something|everything|your|our|my|the|if|how|why|\w+ (es)?|\w*(cion|mente|dad)|cuenta|pago|pedido|compra|factura|correo|clase|reunion|vuelo|reserva|solicitud|proceso|entrevista|order|account|payment|application|interview|class|meeting|flight)$/;
const NOMBRE_MES = '(?:enero|febrero|marzo|abril|mayo|junio|julio|agosto|sep?tiembre|octubre|noviembre|diciembre|january|february|march|april|may|june|july|august|september|october|november|december)';

// Palabras que van en mayúscula en medio de una frase y no identifican a nadie. Sin tildes y en minúscula.
const CORRIENTES = new Set(('lunes martes miercoles jueves viernes sabado domingo enero febrero marzo abril mayo junio julio agosto septiembre octubre noviembre diciembre monday tuesday wednesday thursday friday saturday sunday january february march april may june july august september october november december navidad christmas ' +
  'colombia bogota medellin cali barranquilla cartagena bucaramanga pereira manizales cucuta ibague pasto america latam europa spanish english ingles espanol frances ' +
  'desarrollador desarrolladora developer analista analyst ingeniero ingeniera engineer engineering tester qa automation backend frontend fullstack full stack data datos bi junior jr senior sr soporte support software web auxiliar tecnico practicante asistente assistant product designer disenador disenadora devops scientist science machine learning manager lider lead intern trainee coordinador consultor consultant founding freelancer ' +
  'python java javascript typescript kotlin react angular node sql excel power docker aws azure linux windows mac android ios flutter go php net api ia ai ml ux ui it ti crm sap ' +
  'google gmail calendar meet drive play microsoft teams outlook office zoom apple icloud iphone ipad netflix spotify linkedin computrabajo magneto elempleo indeed platzi coursera udemy edx github gitlab slack notion trello figma canva whatsapp instagram facebook tiktok youtube twitter amazon uber rappi didi airbnb booking avianca latam wingo nequi daviplata bancolombia davivienda paypal visa mastercard servientrega coordinadora interrapidisimo dian icetex sena simit runt claro movistar tigo wom mercado libre falabella exito homecenter premium pro plus ' +
  'application editor webmaster french colombian wi-fi wifi public health media reto tecnica torres altos ' +
  'talento humano recursos humanos gestion humana seleccion people hiring team equipo empresa universidad colegio facultad departamento secretaria ministerio alcaldia gobierno centro sede sucursal administracion notaria internet terms privacy policy terminos condiciones date ver click haz re fw fwd pdf sas sa ltda inc llc').split(' '));

/**
 * Última barrera para los nombres que no están en ninguna lista: en medio de una frase, una palabra
 * con mayúscula que no es corriente se oculta. Si casi todo va en mayúscula (títulos en inglés), no aplica.
 */
function ocultarPropios_(t, poner) {
  return t.split('\n').map((linea) => {
    const palabras = linea.match(/\p{L}{4,}/gu) || [];
    if (palabras.length > 3 && palabras.filter((p) => /^\p{Lu}/u.test(p)).length > palabras.length * 0.6) return linea;
    return linea.replace(new RegExp('(?<=[\\p{Ll}\\d\\],;][ \\t]+(?:["“«(])?|(?:^|[.!?¡¿][ \\t]*)(?:A|Para|Con|De|Por|To|For|With|From)[ \\t]+)' + CAP + '(?:[ \\t]+' + CAP + ')*', 'gu'), (m) =>
      m.split(/([ \t]+)/).map((p) => (!p.trim() || p.length < 3 || /^\p{Lu}+$/u.test(p) || CORRIENTES.has(normalizar(p).replace(/['’]s$/, '')) ? p : poner('NOMBRE', p))).join(''));
  }).join('\n').replace(/\[NOMBRE\](?:[ \t]+\[NOMBRE\])+/g, '[NOMBRE]');
}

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

const APELLIDO_MINUSCULA = APELLIDOS_FRECUENTES.map((n) => n.toLowerCase()).filter((n) => n.length > 4)
  .reduce((xs, n) => xs.concat(n, n.normalize('NFD').replace(/[\u0300-\u036f]/g, '')), []).filter((n, i, xs) => xs.indexOf(n) === i).join('|');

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
  t = cambiar(t, /(?:(?:US|COP|EUR|USD) ?)?[$€] ?\d(?:[\d.,]*\d)?|\b(?:COP|USD|EUR) ?\d(?:[\d.,]*\d)?|\b\d[\d.,]* ?(?:mil |millones de )?(?:COP|USD|EUR|pesos|dollars|euros)\b|\b\d[\d.,]* ?(?:mil|millones|lucas|palos)\b/g, 'MONTO');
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
    if (raices.length) t = cambiar(t, new RegExp('(?<![' + '\\p{L}\\d])[\\p{L}\\d.-]*(?:' + variantesNombre_(raices) + ')(?:[\\p{L}\\d.-]*[\\p{L}\\d])?', 'giu'), 'USUARIO');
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
  t = t.replace(new RegExp('((?<!' + L + ')(?:' + insensible_(TRATO) + '|con|para|de|a|y|with|from|to|and)[ \\t]+)((?:' + EN_MINUSCULA + ')(?:[ \\t]+(?:' + APELLIDO_MINUSCULA + '))?)(?!' + L + ')', 'gu'), (m, antes, nombre) => antes + poner('PERSONA', nombre));
  // Saludos, tratamientos y presentaciones: el nombre viene después.
  t = t.replace(new RegExp('((?<!' + L + ')(?:[Hh]ola|HOLA|[Ee]stimad[oa]|[Aa]preciad[oa]|[Qq]uerid[oa]|[Ss]e[ñn]ora?|[Ss]ra?\\.|[Dd]ra?\\.|[Mm]i nombre es|[Mm]e llamo|[Hh]i|[Dd]ear)[,:]?[ \\t]+)(' + CAP + APELLIDOS + ')', 'gu'),
    (m, antes, nombre) => antes + poner('PERSONA', nombre));
  // Firma: una línea con solo dos a cuatro palabras en mayúscula inicial.
  t = t.replace(new RegExp('^([ \\t]*)(' + CAP + '(?:[ \\t]+' + CAP + '){1,3})([ \\t]*)$', 'gmu'),
    (m, a, nombre, b) => a + poner('PERSONA', nombre) + b);
  // Al comienzo de una frase se reconoce por lo que hace: “Zoraida necesita…”, “Yamile dejó…”.
  t = t.replace(new RegExp('(?<=^|[.!?¡¿:,][ \\t]+|\\n)(' + CAP + ')(?=[ \\t]+(?:' + HACE_PERSONA + ')(?!' + L + '))', 'gu'), (m) => (NO_ES_NOMBRE.test(normalizar(m)) || CORRIENTES.has(normalizar(m)) ? m : poner('PERSONA', m)));
  t = t.replace(new RegExp('((?<!' + L + ')(?:a nombre de|de parte de|pregunta por|preguntes por|(?:el|la) señora?|pasajer[oa]:?|titular:?)[ \\t]+)(?!(?:tu|su|mi|la|el|los|las|un|una|que|quien|otra|otro|nuestr[oa]|de|del)(?!' + L + '))(\\p{Ll}{3,}(?:[ \\t]+\\p{Ll}{4,})?)', 'giu'), (m, antes, nombre) => antes + poner('PERSONA', nombre));
  // Claves hechas con palabras: guayaba-42, velvet-otter-mango.
  t = t.replace(/((?:clave|contrase[ñn]a|palabra|password|passphrase|phrase|frase|paste|pega|c[oó]digo)[^\n]{0,40}?[ :]+)((?=[\p{L}\d-]*\d)[\p{L}\d]+(?:-[\p{L}\d]+)+|\p{Ll}+(?:-\p{Ll}+){2,})(?![\p{L}\d-])/giu, (m, a, b) => a + poner('CODIGO', b));
  if (!op.numerar) t = ocultarPropios_(t, poner);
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
  // “Administración Torres” no es motivo para ocultar la palabra administración.
  return esPersona ? [visible].concat(palabras.filter((p) => !CORRIENTES.has(normalizar(p)))) : [];
}

/** Lo único que puede salir de Google: asunto y fragmento, ya enmascarados. */
function prepararParaApi(correo, misNombres) {
  const op = { nombres: (misNombres || []).concat(nombreRemitente(correo.de)) };
  const asunto = enmascarar(correo.asunto, op).texto.slice(0, 200);
  const fragmento = enmascarar(String(correo.texto || '').slice(0, 3000), op).texto.replace(/\s+/g, ' ').trim().slice(0, 500);
  const problema = quedanDatos(asunto) || quedanDatos(fragmento);
  return { subject: asunto, snippet: fragmento, problema: problema };
}
