import { useCallback, useEffect, useState } from 'react';
import { api, SinSesion } from './api';

/** Carga datos y los vuelve a pedir cuando cambia la ruta. */
export function useDatos(ruta, alSalir) {
  const [estado, setEstado] = useState({ ruta, datos: null, error: '' });
  const [vuelta, setVuelta] = useState(0);
  useEffect(() => {
    let vigente = true;
    api(ruta)
      .then((datos) => vigente && setEstado({ ruta, datos, error: '' }))
      .catch((e) => {
        if (!vigente) return;
        if (e instanceof SinSesion) alSalir();
        else setEstado((s) => ({ ruta, datos: s.ruta === ruta ? s.datos : null, error: e.message }));
      });
    return () => { vigente = false; };
  }, [ruta, vuelta, alSalir]);
  const recargar = useCallback(() => setVuelta((v) => v + 1), []);
  // Al cambiar de lista no se muestran los datos de la anterior.
  const vigente = estado.ruta === ruta;
  return { datos: vigente ? estado.datos : null, error: vigente ? estado.error : '', recargar };
}

export function Aviso({ children, tipo = 'mal' }) {
  if (!children) return null;
  return (
    <p role={tipo === 'mal' ? 'alert' : 'status'} className={`hoja mb-4 px-4 py-3 text-sm ${tipo === 'mal' ? 'text-mal' : 'text-tinta'}`}>
      {children}
    </p>
  );
}

export function Vacio({ titulo, children }) {
  return (
    <div className="hoja px-6 py-12 text-center">
      <h2 className="text-lg font-semibold">{titulo}</h2>
      <p className="mx-auto mt-1 max-w-md text-suave">{children}</p>
    </div>
  );
}

export function Cargando() {
  return <p role="status" className="py-12 text-center text-suave">Cargando…</p>;
}

export function Titulo({ children, nota }) {
  return (
    <div className="mb-5">
      <h1 className="text-2xl font-semibold tracking-tight">{children}</h1>
      {nota && <p className="mt-1 max-w-2xl text-suave">{nota}</p>}
    </div>
  );
}
