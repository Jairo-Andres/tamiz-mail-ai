import { useEffect, useRef, useState } from 'react';
import { api, conCuenta, fecha, ORIGEN } from '../api';
import { Aviso, Cargando, Titulo, useDatos, Vacio } from '../comun';

function CorreoDemo({ referencia, cerrar }) {
  const ref = useRef(null);
  const { datos, error } = useDatos('/demo/emails/' + referencia, cerrar);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} onClose={cerrar} aria-labelledby="titulo-correo" className="m-auto w-[min(34rem,92vw)] rounded-lg border border-linea bg-hoja p-6 text-tinta backdrop:bg-black/50">
      <h2 id="titulo-correo" className="text-lg font-semibold">{datos?.subject || 'Correo inventado'}</h2>
      {error && <p className="text-mal">{error}</p>}
      {datos && <><p className="mt-1 text-sm break-words text-suave">{datos.from}</p><p className="mt-4">{datos.body}</p></>}
      <p className="mt-5 border-t border-linea pt-3 text-sm text-suave">Este correo es inventado. Con una cuenta real, el panel abre el hilo en Gmail y nunca guarda su texto.</p>
      <form method="dialog" className="mt-4 text-right"><button className="boton">Cerrar</button></form>
    </dialog>
  );
}

export default function Revision({ cuenta, categorias, porCuenta, demo, alSalir }) {
  const [vista, setVista] = useState('dudosos');
  const { datos, error, recargar } = useDatos('/review' + conCuenta(cuenta, { scope: vista }), alSalir);
  const [elegidas, setElegidas] = useState({});
  const [ocupado, setOcupado] = useState(null);
  const [aviso, setAviso] = useState({});
  const [abierto, setAbierto] = useState(null);
  const de = (x) => porCuenta[x.account] || categorias;
  const nombre = (id, x) => de(x).find((c) => c.id === id)?.nombre || id;

  async function guardar(x, categoria) {
    setOcupado(x.decision_id);
    try {
      const r = await api('/corrections', 'POST', { decision_id: x.decision_id, category: categoria });
      const texto = categoria === x.category ? `Confirmado como ${nombre(categoria, x)}.` : `Corregido a ${nombre(categoria, x)}. Gmail se actualiza en la próxima ejecución.`;
      setAviso({ tipo: 'bien', texto: texto + (r.proposed_rule ? ' Hay una regla nueva por aprobar.' : '') });
      recargar();
    } catch (e) {
      setAviso({ tipo: 'mal', texto: e.message });
    }
    setOcupado(null);
  }

  return (
    <>
      <Titulo nota={vista === 'dudosos' ? 'Correos que el sistema prefirió no decidir. Siguen en tu bandeja.' : 'Confirma que lo archivado no era importante. Cada respuesta mide la precisión.'}>Revisión</Titulo>
      <div className="mb-4 flex gap-2" role="group" aria-label="Qué revisar">
        {[['dudosos', 'Dudosos'], ['archivados', 'Archivados']].map(([id, t]) => (
          <button key={id} aria-pressed={vista === id} className={vista === id ? 'boton-fuerte' : 'boton'} onClick={() => { setVista(id); setAviso({}); }}>{t}</button>
        ))}
      </div>
      <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>
      <Aviso>{error}</Aviso>
      {!datos && !error && <Cargando />}
      {datos && !datos.items.length && <Vacio titulo="No queda nada por revisar">Cuando el sistema dude de un correo, aparecerá aquí.</Vacio>}
      <ul className="space-y-3">
        {datos?.items.map((x) => {
          const sugerida = x.category === 'por_revisar' || de(x).find((c) => c.id === x.category)?.activa === false ? '' : x.category;
          const elegida = elegidas[x.decision_id] ?? sugerida;
          return (
            <li key={x.decision_id} className="hoja grid gap-4 p-4 sm:p-5 lg:grid-cols-[1fr_auto] lg:items-center">
              <div className="min-w-0">
                <p className="font-semibold break-words">{x.domain || 'Remitente sin dominio'}</p>
                <p className="mt-0.5">{x.reason}</p>
                <p className="mt-1 text-sm text-suave">
                  {vista === 'archivados' && <>{nombre(x.category, x)} · </>}{ORIGEN[x.source] || x.source} · {x.account} · {fecha(x.last_message_at)}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {x.gmail_ref && (demo
                  ? <button className="boton" onClick={() => setAbierto(x.gmail_ref)}>Ver correo</button>
                  : <a className="boton" href={`https://mail.google.com/mail/#all/${encodeURIComponent(x.gmail_ref)}`} target="_blank" rel="noreferrer">Abrir en Gmail</a>)}
                <select className="campo w-auto max-w-full" aria-label={`Categoría de ${x.domain}`} value={elegida}
                  onChange={(e) => setElegidas({ ...elegidas, [x.decision_id]: e.target.value })}>
                  <option value="" disabled>Elige categoría</option>
                  {de(x).filter((c) => c.id !== 'por_revisar' && c.activa !== false).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
                </select>
                <button className="boton-fuerte" disabled={!elegida || ocupado === x.decision_id} onClick={() => guardar(x, elegida)}>
                  {elegida && elegida === sugerida ? 'Confirmar' : 'Corregir'}
                </button>
              </div>
            </li>
          );
        })}
      </ul>
      {abierto && <CorreoDemo referencia={abierto} cerrar={() => setAbierto(null)} />}
    </>
  );
}
