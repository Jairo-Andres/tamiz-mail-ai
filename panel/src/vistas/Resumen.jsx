import { conCuenta, numero, plural, porciento } from '../api';
import { Aviso, Cargando, Titulo, useDatos, Vacio } from '../comun';
import { BarraOrigen, BarrasCategorias, ColumnasPorDia } from '../graficos';

export default function Resumen({ cuenta, dias, categorias, alSalir, ir }) {
  const { datos: m, error } = useDatos('/metrics' + conCuenta(cuenta, { days: dias }), alSalir);
  if (error) return <Aviso>{error}</Aviso>;
  if (!m) return <Cargando />;
  if (!m.total) return <Vacio titulo="Todavía no hay correos">Aquí solo cuentan las ejecuciones en modo real. Las simulaciones están en Ejecuciones y en tu hoja de Google.</Vacio>;

  const s = m.by_source;
  const partes = [
    { id: 'sensible', nombre: 'Sensibles', valor: m.sensitive, color: 's3', nota: 'Nunca salieron de Google' },
    { id: 'regla', nombre: 'Reglas', valor: (s.regla || 0) + (s.correccion || 0), color: 's1', nota: 'Resueltos sin IA' },
    { id: 'ia', nombre: 'IA', valor: (s.llm || 0) + (s.modelo || 0), color: 's2', nota: 'Con el texto enmascarado' },
    { id: 'revision', nombre: 'Detenidos', valor: s.revision || 0, color: 's4', nota: 'No pasaron un control' },
  ];
  const filas = categorias.filter((c) => !c.solo_reglas).map((c) => ({ id: c.id, nombre: c.nombre, valor: m.by_category[c.id] || 0, nota: c.descripcion }))
    .sort((a, b) => b.valor - a.valor);
  const bien = m.important_archived === 0;

  return (
    <>
      <section className="mb-5 grid gap-5 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <h1 className="max-w-2xl text-3xl font-semibold tracking-tight">
            {!m.reviewed ? 'Aún no has revisado ningún correo' : bien ? 'Ningún correo importante archivado por error' :
              plural(m.important_archived, 'correo importante archivado por error', 'correos importantes archivados por error')}
          </h1>
          <p className="mt-2 text-suave">
            {m.reviewed ? `Comprobado en ${plural(m.reviewed, 'correo revisado', 'correos revisados')} a mano, de ${numero(m.total)} clasificados.` : 'Revisa una muestra de archivados para medir los errores.'}
          </p>
        </div>
        <button className="boton" onClick={() => ir('revision')}>Revisar una muestra</button>
      </section>

      <section className="hoja p-5 sm:p-6">
        <h2 className="mb-4 text-lg font-semibold">Qué capa decidió cada correo</h2>
        <BarraOrigen partes={partes} total={m.total} />
      </section>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="hoja p-5 sm:p-6">
          <h2 className="mb-1 text-lg font-semibold">Correos por categoría</h2>
          <p className="mb-4 text-sm text-suave">Seguridad y salud no aparecen: la API solo conoce su cantidad total.</p>
          <BarrasCategorias filas={filas} />
        </section>
        <section className="hoja p-5 sm:p-6">
          <h2 className="mb-1 text-lg font-semibold">Correos por día</h2>
          <ColumnasPorDia dias={m.by_day} />
        </section>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        <section className="hoja p-5 sm:p-6">
          <h2 className="mb-1 text-lg font-semibold">Precisión comprobada</h2>
          <p className="mb-3 text-sm text-suave">Solo cuenta los correos que alguien revisó.</p>
          {Object.keys(m.precision).length ? (
            <table className="w-full text-sm">
              <thead><tr className="border-b border-linea text-left text-suave">
                <th className="py-2 font-medium">Categoría</th><th className="py-2 text-right font-medium">Revisados</th><th className="py-2 text-right font-medium">Aciertos</th>
              </tr></thead>
              <tbody>
                {categorias.filter((c) => m.precision[c.id]).map((c) => (
                  <tr key={c.id} className="border-b border-linea last:border-0">
                    <td className="py-2">{c.nombre}</td>
                    <td className="cifra py-2 text-right">{numero(m.precision[c.id].reviewed)}</td>
                    <td className="cifra py-2 text-right">{porciento(m.precision[c.id].correct / m.precision[c.id].reviewed)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : <p className="text-suave">Confirma o corrige correos en Revisión para ver esta tabla.</p>}
        </section>
        <section className="hoja p-5 sm:p-6">
          <h2 className="mb-3 text-lg font-semibold">Funcionamiento</h2>
          <dl className="divide-y divide-linea text-sm">
            {[
              ['Ejecuciones reales', numero(m.runs)],
              ['Errores', numero(m.errors)],
              ['Pasaron por revisión manual', porciento(m.review_share)],
              ['Sin llamar a la IA (estimado)', porciento(m.llm_avoided_estimate)],
              ['Tono negativo, según la IA', numero(m.by_sentiment.negativo || 0)],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2.5"><dt className="text-suave">{k}</dt><dd className="cifra font-semibold">{v}</dd></div>
            ))}
          </dl>
        </section>
      </div>
    </>
  );
}
