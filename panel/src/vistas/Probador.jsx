import { useMemo, useState } from 'react';
import {
  categoriaPorId, clasificarPorReglas, debeArchivar, detectarSensible, dominioDe, hayIndicioDeProceso, prepararParaApi,
} from 'virtual:tamiz-reglas';
import { Titulo } from '../comun';

const EJEMPLOS = [
  { titulo: 'Sin regla', de: 'Laura Méndez <laura@acmesoftware.example>', asunto: 'Cambio de planes', texto: 'Hola Camilo, mañana no alcanzo a llegar al evento. Llámame al 310 555 0142 o escribe a laura@acmesoftware.example. Estamos en la Calle 45 # 12-34.' },
  { titulo: 'Reclutadora', de: 'Marta Ríos <mrios@orbita.example>', asunto: 'Sobre tu candidatura', texto: 'Hola Camilo, revisamos tu hoja de vida y queremos avanzar contigo a la siguiente fase.' },
  { titulo: 'Código de acceso', de: 'Verificación <no-reply@tiendaluna.example>', asunto: 'Tu código de verificación es 482913', texto: 'No compartas este código con nadie.' },
  { titulo: 'Alerta de empleo', de: 'LinkedIn <jobalerts-noreply@linkedin.com>', asunto: '«python developer»: 12 nuevos empleos', texto: 'Varias empresas están contratando.' },
  { titulo: 'Tienda', de: 'Moda Sol <news@modasol.example>', asunto: 'Tu código de descuento te espera', texto: 'Usa el código SOL20 y estrena hoy en https://modasol.example/oferta?u=8812.' },
];

function analizar(c) {
  const correo = { de: c.de, dominio: dominioDe(c.de), asunto: c.asunto, texto: c.texto };
  const local = detectarSensible(correo) || clasificarPorReglas(correo, []);
  if (local) return { correo, local, archiva: debeArchivar(local.category, correo, []) };
  return { correo, envio: prepararParaApi(correo, []), indicio: hayIndicioDeProceso(correo) };
}

function Marcado({ children }) {
  return String(children).split(/(\[[A-Z]+\])/).map((p, i) => (/^\[[A-Z]+\]$/.test(p)
    ? <mark key={i} className="rounded bg-realce px-1 font-semibold text-tinta">{p}</mark> : p));
}

export default function Probador() {
  const [c, setC] = useState(EJEMPLOS[0]);
  const r = useMemo(() => analizar(c), [c]);
  const poner = (k) => (e) => setC({ ...c, [k]: e.target.value });
  const titulo = r.local
    ? r.local.source === 'sensible' ? 'Se queda en Google' : 'Lo resuelve una regla'
    : r.envio.problema ? 'No se envía: va a revisión' : 'Se envía enmascarado a la IA';

  return (
    <>
      <Titulo nota="Escribe un correo inventado y mira qué saldría de Google. Todo se calcula en tu navegador, con el mismo código que corre en Apps Script.">Probador</Titulo>
      <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Ejemplos">
        {EJEMPLOS.map((e) => <button key={e.titulo} className="boton" onClick={() => setC(e)}>{e.titulo}</button>)}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <section className="hoja space-y-4 p-5 sm:p-6" aria-label="Correo de prueba">
          <label className="block"><span className="rotulo">De</span><input className="campo" value={c.de} onChange={poner('de')} /></label>
          <label className="block"><span className="rotulo">Asunto</span><input className="campo" value={c.asunto} onChange={poner('asunto')} /></label>
          <label className="block"><span className="rotulo">Mensaje</span><textarea className="campo min-h-44 py-2.5" value={c.texto} onChange={poner('texto')} /></label>
        </section>
        <section className="hoja p-5 sm:p-6" aria-live="polite" data-prueba="resultado">
          <h2 className="text-xl font-semibold">{titulo}</h2>
          {r.local ? (
            <>
              <p className="mt-1 text-suave">{r.local.reason}. La IA no recibe nada de este correo.</p>
              <dl className="mt-5 divide-y divide-linea border-y border-linea">
                {[['Etiqueta', categoriaPorId(r.local.category).nombre], ['Acción', r.archiva ? 'Etiquetar y archivar' : 'Etiquetar y dejar en la bandeja'], ['Prioridad', categoriaPorId(r.local.category).prioridad]].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-suave">{k}</dt><dd className="text-right font-medium">{v}</dd></div>
                ))}
              </dl>
            </>
          ) : (
            <>
              <p className="mt-1 text-suave">{r.envio.problema ? r.envio.problema + '. Ante la duda, el correo se queda en la bandeja.' : 'Esto es todo lo que recibiría la IA:'}</p>
              {!r.envio.problema && (
                <dl className="mt-5 space-y-4 border-t border-linea pt-4">
                  {[['Dominio', r.correo.dominio || 'sin dominio'], ['Asunto', r.envio.subject], ['Fragmento', r.envio.snippet]].map(([k, v]) => (
                    <div key={k}><dt className="text-sm text-suave">{k}</dt><dd className="mt-0.5 break-words"><Marcado>{v}</Marcado></dd></div>
                  ))}
                </dl>
              )}
              {r.indicio && !r.envio.problema && <p className="mt-5 text-sm text-suave">Parece un proceso activo: si la IA quisiera archivarlo, iría a revisión.</p>}
            </>
          )}
        </section>
      </div>
      <p className="mt-4 max-w-2xl text-sm text-suave">El enmascarado reduce lo que se expone, pero no es perfecto con nombres poco comunes. Por eso lo sensible se detiene antes.</p>
    </>
  );
}
