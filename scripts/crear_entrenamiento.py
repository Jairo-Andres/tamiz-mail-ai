"""Genera datos/entrenamiento.json con plantillas propias.

No reutiliza los 50 correos de prueba: medir con los mismos datos del
entrenamiento daría una precisión falsa.
"""
import itertools
import json
import random
from pathlib import Path

EMPRESAS = ["Alfa Digital", "Cóndor Tech", "Marea Software", "Pixel Sur", "Nexo Datos"]
CARGOS = ["desarrollador junior", "analista de datos", "ingeniero de soporte", "backend Python", "QA automatizador"]
P = {
    "proceso_activo": [
        ("empresa.example", "Siguiente paso para {c}", "Hola [PERSONA], nos gustó tu perfil. ¿Qué día puedes reunirte con el equipo de {e}?"),
        ("talento.example", "Conversemos sobre la vacante", "Soy del equipo de selección de {e}. ¿Tienes disponibilidad para una llamada sobre el cargo de {c}?"),
        ("empresa.example", "Respuesta a tu candidatura", "Revisamos tu hoja de vida para {c} y queremos continuar contigo en {e}."),
        ("linkedin.com", "[PERSONA] te envió un mensaje", "Hola, trabajo en {e} y busco {c}. ¿Te interesa conversar esta semana?"),
        ("empresa.example", "Decisión sobre tu proceso", "Gracias por participar en {e}. Esta vez seguiremos con otro candidato para {c}."),
        ("empresa.example", "Caso práctico", "Te enviamos el ejercicio para {c}. Entrégalo antes del viernes y agenda la reunión con {e}."),
    ],
    "postulaciones_enviadas": [
        ("portal.example", "Recibimos tu aplicación a {c}", "Tu solicitud fue registrada. {e} la revisará. Mensaje automático, no respondas."),
        ("empresa.example", "Gracias por postularte", "Hemos recibido tu hoja de vida para {c}. Si tu perfil se ajusta, te contactaremos."),
        ("linkedin.com", "Tu solicitud se envió a {e}", "Enviamos tu solicitud para {c}."),
        ("computrabajo.com", "Tu postulación fue enviada", "Te postulaste a {c} en {e}."),
        ("ats.example", "Application received", "Thank you for applying to {c} at {e}. This is an automated message."),
    ],
    "alertas_empleo": [
        ("portal.example", "Nuevas vacantes de {c}", "{e} busca {c}. Mira 20 empleos más. Cancelar alerta."),
        ("boletin.example", "Empleos remotos de la semana", "Lista de vacantes: {c}, diseñador, administrador. Remoto. Ver todas las ofertas."),
        ("linkedin.com", "{e} está contratando", "Empleos recomendados: {c}. Ver más empleos."),
        ("computrabajo.com", "Ofertas para ti", "Vacantes de {c} en tu ciudad. {e} y otras empresas."),
        ("portal.example", "Trabajos que coinciden contigo", "Esta semana hay vacantes nuevas de {c}. Date de baja de la alerta."),
    ],
    "estudio_becas": [
        ("universidad.edu.co", "Horario de clases", "Consulta el calendario académico, las materias y los exámenes del semestre."),
        ("fundacion.example", "Becas abiertas", "Convocatoria de becas para maestría. Cierra en marzo. Requisitos e inscripción."),
        ("programa.example", "Fuiste admitido al programa", "Tu cupo en el programa de formación está listo. Las clases empiezan pronto con el tutor."),
        ("universidad.edu.co", "Entrega del trabajo final", "El profesor publicó las notas del curso y la guía del proyecto."),
        ("academia.example", "Bienvenida al diplomado", "Tu cupo gratuito quedó confirmado. Primera clase y materiales del programa."),
    ],
    "pagos_compras": [
        ("tienda.example", "Tu pedido fue despachado", "La transportadora entregará tu compra. Número de guía [CODIGO]."),
        ("servicios.example", "Factura disponible", "Valor a pagar [MONTO]. Fecha límite de pago el viernes."),
        ("tienda.example", "Estamos preparando tu compra", "Te avisaremos cuando el paquete salga. Total [MONTO]."),
        ("pagos.example", "Recibo de pago", "Recibimos tu pago de [MONTO] por la suscripción."),
        ("tienda.example", "Tu paquete llega mañana", "El pedido está en reparto con la transportadora."),
    ],
    "promociones_redes": [
        ("tienda.example", "Hasta 60 % de descuento", "Usa el cupón y compra hoy. Envío gratis en toda la tienda. Oferta limitada."),
        ("cursos.example", "Aprende para tu entrevista", "Curso con descuento. Suscríbete hoy y cancela cuando quieras. Oferta."),
        ("linkedin.com", "[PERSONA] comentó tu publicación", "Mira los comentarios y reacciones de tu red."),
        ("redes.example", "Tienes nuevas notificaciones", "Tus amigos publicaron fotos e historias nuevas."),
        ("moda.example", "Tu cupón vence hoy", "Estrena con el código de descuento [CODIGO]. Compra ya."),
    ],
}
datos = []
for cat, plantillas in P.items():
    for (dom, a, t), e, c in itertools.product(plantillas, EMPRESAS, CARGOS):
        if "{" not in a + t and (e, c) != (EMPRESAS[0], CARGOS[0]):
            continue
        datos.append({"domain": dom, "subject": a.format(e=e, c=c), "snippet": t.format(e=e, c=c), "category": cat})
azar = random.Random(3)
por_cat = {c: [d for d in datos if d["category"] == c] for c in P}
# Mismo peso para cada categoría, aunque unas tengan más variantes.
salida = [azar.choice(por_cat[c]) if i >= len(por_cat[c]) else por_cat[c][i] for c in P for i in range(60)]
azar.shuffle(salida)
(Path(__file__).parent.parent / "datos" / "entrenamiento.json").write_text(json.dumps(salida, ensure_ascii=False, indent=0) + "\n", "utf-8")
print(len(salida), "ejemplos")
