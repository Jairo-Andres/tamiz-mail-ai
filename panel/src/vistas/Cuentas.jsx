import { useState } from 'react';
import { api, fecha } from '../api';
import { Aviso, Cargando, Titulo, useDatos } from '../comun';

/** Dirección, cuenta y clave en un solo texto, para pegarlo una vez en la hoja. */
const codigoDe = (r) => 'tamiz1.' + btoa(JSON.stringify({ url: location.origin, account: r.name, secret: r.secret }));

function Codigo({ dato, cerrar }) {
  const [copiado, setCopiado] = useState('');
  const codigo = codigoDe(dato);
  async function copiar() {
    try {
      await navigator.clipboard.writeText(codigo);
      setCopiado('Copiado.');
    } catch {
      setCopiado('Tu navegador no dejó copiar. Selecciona el texto y cópialo a mano.');
    }
  }
  return (
    <section className="hoja mb-5 p-4 sm:p-5" aria-labelledby="titulo-codigo">
      <h2 id="titulo-codigo" className="text-lg font-semibold">Código de conexión de {dato.name}</h2>
      <p className="mt-1 text-sm text-suave">Se muestra una sola vez. Da acceso a esta cuenta en Tamiz: no lo compartas.</p>
      <label className="mt-4 block"><span className="rotulo">Código</span>
        <input className="campo" readOnly value={codigo} onFocus={(e) => e.target.select()} /></label>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button className="boton-fuerte" onClick={copiar}>Copiar código</button>
        <button className="boton" onClick={cerrar}>Ya lo pegué</button>
        <span role="status" className="text-sm text-suave">{copiado}</span>
      </div>
      <ol className="mt-5 list-decimal space-y-1 pl-5 text-sm">
        <li>Entra a Google con el otro correo y crea una hoja de cálculo.</li>
        <li>Pega el script de Tamiz como explica la <a className="underline" href="https://github.com/Jairo-Andres/tamiz-mail-ai/blob/main/docs/instalacion.md#1-apps-script" target="_blank" rel="noreferrer">guía de instalación</a>.</li>
        <li>En esa hoja elige Tamiz &gt; Conectar con el servicio y pega este código.</li>
      </ol>
    </section>
  );
}

function Categorias({ lista }) {
  const orden = ['alta', 'media', 'baja'];
  const activas = lista.filter((c) => c.activa !== false).sort((a, b) => orden.indexOf(a.prioridad) - orden.indexOf(b.prioridad));
  return (
    <details className="mt-3">
      <summary className="cursor-pointer text-sm font-medium">{activas.length} categorías activas</summary>
      <div className="mt-2 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-suave"><tr><th className="py-1.5 pr-4 font-medium">Categoría</th><th className="py-1.5 pr-4 font-medium">Prioridad</th><th className="py-1.5 pr-4 font-medium">Archiva</th><th className="py-1.5 font-medium">La IA la usa</th></tr></thead>
          <tbody className="divide-y divide-linea border-t border-linea">
            {activas.map((c) => (
              <tr key={c.id}><td className="py-1.5 pr-4">{c.nombre}</td><td className="py-1.5 pr-4 capitalize">{c.prioridad}</td><td className="py-1.5 pr-4">{c.archivar ? 'Sí' : 'No'}</td>
                <td className="py-1.5">{c.solo_reglas || c.id === 'por_revisar' ? 'No' : 'Sí'}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}

export default function Cuentas({ porCuenta, demo, alSalir, actualizar }) {
  const { datos, error, recargar } = useDatos('/accounts', alSalir);
  const [nombre, setNombre] = useState('');
  const [codigo, setCodigo] = useState(null);
  const [confirmar, setConfirmar] = useState(null);
  const [aviso, setAviso] = useState({});

  async function hacer(f, texto) {
    setConfirmar(null);
    try {
      const r = await f();
      setCodigo(r?.secret ? r : null);
      setAviso(texto ? { tipo: 'bien', texto } : {});
      recargar();
      actualizar();
      return true;
    } catch (e) {
      setAviso({ tipo: 'mal', texto: e.message });
      return false;
    }
  }

  return (
    <>
      <Titulo nota="Cada correo tiene sus propias categorías, reglas y clave. Las categorías se cambian en la pestaña Categorias de su hoja.">Cuentas</Titulo>
      <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>
      <Aviso>{error}</Aviso>
      {codigo && <Codigo key={codigo.secret} dato={codigo} cerrar={() => setCodigo(null)} />}
      {datos?.can_connect && (
        <form className="hoja mb-5 flex flex-wrap items-end gap-3 p-4 sm:p-5"
          onSubmit={async (e) => { e.preventDefault(); if (await hacer(() => api('/accounts', 'POST', { name: nombre }))) setNombre(''); }}>
          <label className="grow sm:max-w-xs"><span className="rotulo">Conectar otro correo</span>
            <input className="campo" value={nombre} onChange={(e) => setNombre(e.target.value.toLowerCase())} placeholder="segundo-correo" required maxLength={40}
              pattern="[a-z0-9][a-z0-9_\-]*" title="Minúsculas, números y guiones. Es un nombre para ti, no la dirección" /></label>
          <button className="boton-fuerte">Crear código</button>
          <p className="w-full text-sm text-suave">Es solo un nombre para reconocerlo aquí; no escribas la dirección del correo.</p>
        </form>
      )}
      {datos && !datos.can_connect && <p className="mb-5 text-sm text-suave">{demo ? 'La demo no conecta correos reales.' : 'Para conectar otro correo desde aquí falta SESSION_SECRET en el servicio.'}</p>}
      {!datos && !error && <Cargando />}
      <ul className="space-y-3">
        {datos?.accounts.map((c) => (
          <li key={c.name} className="hoja p-4 sm:p-5">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold">{c.name}</h2>
                <p className="mt-0.5 text-sm text-suave">
                  {!c.active ? 'Desconectada. Su historial se conserva' : c.last_run ? `Última ejecución: ${fecha(c.last_run)}` : 'Todavía no ha enviado nada'}
                  {c.active && !c.categories_updated && ' · Usa las categorías iniciales'}
                </p>
              </div>
              {c.managed && (confirmar === c.name ? (
                <span className="flex flex-wrap items-center gap-2 text-sm">El código actual deja de servir. ¿Continuar?
                  <button className="boton-fuerte" onClick={() => hacer(() => api(`/accounts/${c.name}/key`, 'POST'))}>Crear código nuevo</button>
                  {c.active && <button className="boton" onClick={() => hacer(() => api(`/accounts/${c.name}`, 'DELETE'), 'Cuenta desconectada.')}>Solo desconectar</button>}
                  <button className="boton" onClick={() => setConfirmar(null)}>Cancelar</button>
                </span>
              ) : <button className="boton" onClick={() => setConfirmar(c.name)}>{c.active ? 'Cambiar o desconectar' : 'Volver a conectar'}</button>)}
            </div>
            {porCuenta[c.name] && <Categorias lista={porCuenta[c.name]} />}
          </li>
        ))}
      </ul>
    </>
  );
}
