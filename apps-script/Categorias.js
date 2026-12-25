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
