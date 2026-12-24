# language: es
Característica: Clasificar el correo sin exponer datos

  Escenario: Un código de verificación nunca sale de Google
    Dado un correo con asunto "Tu código de verificación es 482913"
    Cuando se procesa un lote
    Entonces se etiqueta como "Seguridad y cuentas"
    Y no se envía a la API
    Y se queda en la bandeja

  Escenario: Un correo de salud nunca sale de Google
    Dado un correo con asunto "Confirmación de tu cita médica"
    Cuando se procesa un lote
    Entonces se etiqueta como "Salud"
    Y no se envía a la API
    Y se queda en la bandeja

  Escenario: Una encuesta automática no es un proceso activo
    Dado un correo de "avisos@computrabajo.com" con asunto "¿La empresa se comunicó contigo?"
    Cuando se procesa un lote
    Entonces se etiqueta como "Postulaciones enviadas"
    Y no se envía a la API

  Escenario: Un correo desconocido se envía enmascarado
    Dado un correo con asunto "Novedades para Laura Méndez"
    Cuando se procesa un lote
    Entonces la API recibe el asunto "Novedades para [PERSONA]"

  Escenario: Si la IA no sabe, el correo se queda para revisión
    Dado un correo con asunto "Actualización"
    Y la IA responde "no_se"
    Cuando se procesa un lote
    Entonces se etiqueta como "Por revisar"
    Y se queda en la bandeja
