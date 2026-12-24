import { useState } from 'react';
import { api, conCuenta, fecha, numero, plural } from '../api';
import { Aviso, Cargando, Titulo, useDatos, Vacio } from '../comun';

export default function Ejecuciones({ cuenta, alSalir }) {
  const { datos, error, recargar } = useDatos('/runs' + conCuenta(cuenta), alSalir);
  const [confirmar, setConfirmar] = useState(null);
  const [aviso, setAviso] = useState({});

  async function deshacer(r) {
    setConfirmar(null);
    try {
      const x = await api(`/runs/${r.id}/undo`, 'POST');
      setAviso({ tipo: 'bien', texto: x.undo === 'hecho' ? 'Ejecución deshecha.' : 'Pedido guardado. Se deshace en la próxima ejecución de esa cuenta.' });
      recargar();
    } catch (e) {
      setAviso({ tipo: 'mal', texto: e.message });
    }
  }

  return (
    <>
      <Titulo nota="Deshacer quita las etiquetas y devuelve a la bandeja lo que archivó esa ejecución.">Ejecuciones</Titulo>
      <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>
      <Aviso>{error}</Aviso>
      {!datos && !error && <Cargando />}
      {datos && !datos.runs.length && <Vacio titulo="Sin ejecuciones">Aparecerán cuando Apps Script se conecte con esta API.</Vacio>}
      <ul className="hoja divide-y divide-linea">
        {datos?.runs.map((r) => (
          <li key={r.id} className="grid gap-3 px-4 py-4 sm:grid-cols-[1fr_auto] sm:items-center sm:px-5">
            <div>
              <p className="font-semibold">{fecha(r.started_at)} <span className="font-normal text-suave">· {r.account}{r.mode === 'simulacion' && ' · Simulación'}</span></p>
              <p className="cifra mt-0.5 text-sm text-suave">
                {plural(r.total, 'revisado', 'revisados')}, {plural(r.archived, r.mode === 'real' ? 'archivado' : 'por archivar', r.mode === 'real' ? 'archivados' : 'por archivar')}, {numero(r.sensitive)} sensibles
                {r.errors > 0 && <span className="text-mal">, {plural(r.errors, 'error', 'errores')}</span>}
              </p>
            </div>
            {r.mode === 'simulacion' ? <span className="text-sm text-suave">No movió nada</span>
              : r.undo ? <span className="text-sm text-suave">{r.undo === 'hecho' ? 'Deshecha' : 'Se deshará pronto'}</span>
                : confirmar === r.id ? (
                  <span className="flex flex-wrap items-center gap-2 text-sm">¿Deshacer {plural(r.total, 'correo', 'correos')}?
                    <button className="boton-fuerte" onClick={() => deshacer(r)}>Sí, deshacer</button>
                    <button className="boton" onClick={() => setConfirmar(null)}>Cancelar</button>
                  </span>
                ) : <button className="boton justify-self-start" onClick={() => setConfirmar(r.id)}>Deshacer</button>}
          </li>
        ))}
      </ul>
    </>
  );
}
