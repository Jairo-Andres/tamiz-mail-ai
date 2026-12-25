import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { Aviso, Cargando } from './comun';
import Cuentas from './vistas/Cuentas';
import Ejecuciones from './vistas/Ejecuciones';
import Probador from './vistas/Probador';
import Reglas from './vistas/Reglas';
import Resumen from './vistas/Resumen';
import Revision from './vistas/Revision';

const VISTAS = { resumen: ['Resumen', Resumen], revision: ['Revisión', Revision], reglas: ['Reglas', Reglas], ejecuciones: ['Ejecuciones', Ejecuciones], cuentas: ['Cuentas', Cuentas], probador: ['Probador', Probador] };
const SIN_CUENTA = ['cuentas', 'probador']; // No dependen de la cuenta elegida.
const vistaActual = () => (VISTAS[location.hash.slice(1)] ? location.hash.slice(1) : 'resumen');

function Marca() {
  return (
    <span className="flex items-center gap-2.5 text-lg font-semibold tracking-tight">
      <img src="/favicon.svg" alt="" width="28" height="28" /><span className="whitespace-nowrap">Tamiz<span className="max-sm:sr-only"> Mail AI</span></span>
    </span>
  );
}

function Entrada({ demo, alEntrar }) {
  const [clave, setClave] = useState('');
  const [error, setError] = useState('');
  const [ocupado, setOcupado] = useState(false);
  async function entrar(e) {
    e.preventDefault();
    setOcupado(true);
    try {
      await api('/login', 'POST', { password: clave });
      alEntrar();
    } catch (x) {
      setError(x.message);
      setOcupado(false);
    }
  }
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center px-5 py-10">
      <Marca />
      <h1 className="mt-8 text-3xl font-semibold tracking-tight">Tu correo ordenado, sin exponer lo sensible</h1>
      <p className="mt-3 text-suave">
        {demo ? 'Esta demo usa 50 correos inventados. Puedes corregir, crear reglas y deshacer: todo se reinicia solo.' : 'Entra para ver qué hizo Tamiz con tu correo y corregirlo.'}
      </p>
      <form onSubmit={entrar} className="mt-6 space-y-4">
        {!demo && <label className="block"><span className="rotulo">Contraseña</span>
          <input className="campo" type="password" autoComplete="current-password" value={clave} onChange={(e) => setClave(e.target.value)} required /></label>}
        {error && <p role="alert" className="text-sm text-mal">{error}</p>}
        <button className="boton-fuerte w-full" disabled={ocupado}>{demo ? 'Entrar a la demo' : 'Entrar'}</button>
      </form>
    </main>
  );
}

function Panel({ demo, alSalir }) {
  const [vista, setVista] = useState(vistaActual);
  const [conf, setConf] = useState(null);
  const [cuenta, setCuenta] = useState('');
  const [dias, setDias] = useState('30');
  const [version, setVersion] = useState(0);
  const [error, setError] = useState('');
  useEffect(() => {
    const cambiar = () => { setVista(vistaActual()); scrollTo(0, 0); };
    addEventListener('hashchange', cambiar);
    return () => removeEventListener('hashchange', cambiar);
  }, []);
  const cargar = useCallback(() => { api('/categories').then(setConf).catch((e) => setError(e.message)); }, []);
  useEffect(cargar, [cargar]);
  const Vista = VISTAS[vista][1];

  return (
    <>
      <header className="border-b border-linea bg-hoja">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 pt-4 sm:px-6">
          <Marca />
          <div className="flex items-center gap-2">
            {demo && <button className="boton" onClick={async () => { try { await api('/demo/reset', 'POST'); setVersion((v) => v + 1); } catch (e) { setError(e.message); } }}>Reiniciar demo</button>}
            <button className="boton" onClick={async () => { try { await api('/logout', 'POST'); } finally { alSalir(); } }}>Salir</button>
          </div>
          <nav aria-label="Secciones" className="-mx-1 flex w-full overflow-x-auto">
            {Object.entries(VISTAS).map(([id, [nombre]]) => (
              <a key={id} href={'#' + id} aria-current={vista === id ? 'page' : undefined}
                className={`border-b-2 px-2 py-2.5 text-[13px] font-medium sm:px-3 sm:text-sm whitespace-nowrap ${vista === id ? 'border-marca text-tinta' : 'border-transparent text-suave hover:text-tinta'}`}>{nombre}</a>
            ))}
          </nav>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        {!SIN_CUENTA.includes(vista) && conf && (
          <div className="mb-6 flex flex-wrap gap-3">
            <label className="flex items-center gap-2 text-sm text-suave">Cuenta
              <select className="campo w-auto" value={cuenta} onChange={(e) => setCuenta(e.target.value)}>
                <option value="">Todas</option>{conf.accounts.map((c) => <option key={c}>{c}</option>)}
              </select></label>
            {vista === 'resumen' && <label className="flex items-center gap-2 text-sm text-suave">Periodo
              <select className="campo w-auto" value={dias} onChange={(e) => setDias(e.target.value)}>
                <option value="7">7 días</option><option value="30">30 días</option><option value="90">90 días</option>
              </select></label>}
          </div>
        )}
        {demo && vista !== 'probador' && <p className="mb-6 text-sm text-suave">Demo con correos y cifras inventados.</p>}
        <Aviso>{error}</Aviso>
        {conf ? <Vista key={`${vista}-${version}-${cuenta}`} cuenta={cuenta} cuentas={conf.accounts} dias={dias} categorias={conf.by_account[cuenta] || conf.categories} porCuenta={conf.by_account} actualizar={cargar} demo={demo} alSalir={alSalir} ir={(v) => { location.hash = v; }} /> : !error && <Cargando />}
      </main>
    </>
  );
}

export default function App() {
  const [s, setS] = useState(null);
  const [error, setError] = useState('');
  const alSalir = useCallback(() => setS((x) => ({ ...x, authenticated: false })), []);
  useEffect(() => { api('/session').then(setS).catch((e) => setError(e.message)); }, []);
  if (error) return <main className="mx-auto max-w-md p-6"><Aviso>{error}</Aviso></main>;
  if (!s) return <Cargando />;
  return s.authenticated ? <Panel demo={s.demo} alSalir={alSalir} /> : <Entrada demo={s.demo} alEntrar={() => setS({ ...s, authenticated: true })} />;
}
