import { useState } from 'react';
import { api, conCuenta } from '../api';
import { Aviso, Cargando, Titulo, useDatos, Vacio } from '../comun';

const ORIGENES = { propuesta: 'Propuesta por tus correcciones', ia: 'Propuesta: la IA siempre decide lo mismo de este dominio' };

function Fila({ r, nombre, hacer }) {
  const [palabra, setPalabra] = useState(r.subject_contains);
  const varias = r.also_seen.length > 0;
  const cambio = palabra.trim() !== r.subject_contains;
  return (
    <li className="hoja grid gap-4 p-4 sm:p-5 lg:grid-cols-[1fr_auto] lg:items-end">
      <div className="min-w-0">
        <p className="break-words"><strong className="font-semibold">{r.domain || 'Cualquier remitente'}</strong> pasa a <strong className="font-semibold">{nombre(r.category)}</strong></p>
        <p className="mt-1 text-sm text-suave">{r.account} · {r.active ? 'Activa' : ORIGENES[r.origin] || 'Pausada'}</p>
        {varias && <p className="mt-2 text-sm">Este dominio también envía: {r.also_seen.map(nombre).join(', ')}. Una palabra del asunto evita confusiones.</p>}
      </div>
      <div className="flex flex-wrap items-end gap-2">
        <label className="text-sm">
          <span className="rotulo">El asunto contiene</span>
          <input className="campo w-52" value={palabra} maxLength={120} placeholder="Cualquier asunto" onChange={(e) => setPalabra(e.target.value)} />
        </label>
        {cambio && <button className="boton" onClick={() => hacer(`/rules/${r.id}`, 'PATCH', { subject_contains: palabra }, 'Cambio guardado.')}>Guardar</button>}
        <button className={r.active ? 'boton' : 'boton-fuerte'}
          onClick={() => hacer(`/rules/${r.id}`, 'PATCH', { active: !r.active, subject_contains: palabra }, r.active ? 'Regla en pausa.' : 'Regla activa desde la próxima ejecución.')}>
          {r.active ? 'Pausar' : 'Activar'}
        </button>
        <button className="boton" onClick={() => hacer(`/rules/${r.id}`, 'DELETE', undefined, ORIGENES[r.origin] && !r.active ? 'Propuesta descartada.' : 'Regla eliminada.')}>{ORIGENES[r.origin] && !r.active ? 'Descartar' : 'Eliminar'}</button>
      </div>
    </li>
  );
}

export default function Reglas({ cuenta, cuentas, categorias, porCuenta, alSalir }) {
  const { datos, error, recargar } = useDatos('/rules' + conCuenta(cuenta), alSalir);
  const [aviso, setAviso] = useState({});
  const inicial = { account: cuenta || cuentas[0] || '', domain: '', subject_contains: '', category: '' };
  const [nueva, setNueva] = useState(inicial);
  const de = (c) => porCuenta[c] || categorias;
  const poner = (k) => (e) => setNueva({ ...nueva, [k]: e.target.value });

  async function hacer(ruta, metodo, cuerpo, texto) {
    try {
      await api(ruta, metodo, cuerpo);
      setAviso({ tipo: 'bien', texto });
      recargar();
      return true;
    } catch (e) {
      setAviso({ tipo: 'mal', texto: e.message });
      return false;
    }
  }

  return (
    <>
      <Titulo nota="Se aplican dentro de Google, antes que las reglas incluidas y sin usar IA.">Reglas propias</Titulo>
      <Aviso tipo={aviso.tipo}>{aviso.texto}</Aviso>
      <Aviso>{error}</Aviso>
      <form className="hoja mb-5 grid gap-4 p-4 sm:grid-cols-2 sm:p-5 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] lg:items-end"
        onSubmit={async (e) => { e.preventDefault(); if (await hacer('/rules', 'POST', nueva, 'Regla creada.')) setNueva(inicial); }}>
        <label><span className="rotulo">Cuenta</span>
          <select className="campo" value={nueva.account} onChange={(e) => setNueva({ ...nueva, account: e.target.value, category: '' })} required>{cuentas.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label><span className="rotulo">Dominio del remitente</span>
          <input className="campo" value={nueva.domain} onChange={poner('domain')} placeholder="empresa.com" pattern="[^\s@\/<>]*" title="Solo el dominio, sin @" maxLength={253} /></label>
        <label><span className="rotulo">El asunto contiene</span>
          <input className="campo" value={nueva.subject_contains} onChange={poner('subject_contains')} placeholder="Opcional" maxLength={120} /></label>
        <label><span className="rotulo">Categoría</span>
          <select className="campo" value={nueva.category} onChange={poner('category')} required>
            <option value="" disabled>Elige una</option>
            {de(nueva.account).filter((c) => c.activa !== false).map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
          </select></label>
        <button className="boton-fuerte">Crear regla</button>
      </form>
      {!datos && !error && <Cargando />}
      {datos && !datos.rules.length && <Vacio titulo="Sin reglas propias">Crea una arriba, o corrige dos veces el mismo remitente y el sistema propondrá una.</Vacio>}
      <ul className="space-y-3">{datos?.rules.map((r) => <Fila key={`${r.id}-${r.subject_contains}`} r={r} nombre={(id) => de(r.account).find((c) => c.id === id)?.nombre || id} hacer={hacer} />)}</ul>
    </>
  );
}
