import { useState } from 'react';
import { dia, numero, porciento } from './api';

/** Barra única partida: de dónde salió cada decisión. */
export function BarraOrigen({ partes, total }) {
  const [activa, setActiva] = useState(null);
  const visibles = partes.filter((p) => p.valor > 0);
  return (
    <div>
      <div className="flex h-6 w-full gap-0.5" aria-hidden="true">
        {visibles.map((p, i) => (
          <div key={p.id} onMouseEnter={() => setActiva(p.id)} onMouseLeave={() => setActiva(null)}
            className={`${i === 0 ? 'rounded-l' : ''} ${i === visibles.length - 1 ? 'rounded-r' : ''} transition-opacity`}
            style={{ flex: `${p.valor} 0 4px`, background: `var(--${p.color})`, opacity: activa && activa !== p.id ? 0.35 : 1 }} />
        ))}
      </div>
      <dl className="mt-5 grid gap-x-6 gap-y-5 sm:grid-cols-2 lg:grid-cols-4">
        {partes.map((p) => (
          <div key={p.id} onMouseEnter={() => setActiva(p.id)} onMouseLeave={() => setActiva(null)}>
            <dt className="flex items-center gap-2 text-sm font-medium">
              <span className="size-2.5 shrink-0 rounded-sm" style={{ background: `var(--${p.color})` }} />{p.nombre}
            </dt>
            <dd className="mt-1">
              <span className="cifra text-2xl font-semibold">{numero(p.valor)}</span>
              <span className="cifra ml-2 text-suave">{porciento(total ? p.valor / total : 0)}</span>
              <span className="mt-1 block text-sm text-suave">{p.nota}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export function BarrasCategorias({ filas }) {
  const maximo = Math.max(1, ...filas.map((f) => f.valor));
  return (
    <ul className="space-y-3">
      {filas.map((f) => (
        <li key={f.id} className="grid grid-cols-[9.5rem_1fr] items-center gap-3 text-sm sm:grid-cols-[12rem_1fr]" title={f.nota}>
          <span>{f.nombre}</span>
          <span className="flex items-center gap-2">
            <span className="h-4 rounded-r" style={{ width: `calc((100% - 3rem) * ${f.valor / maximo})`, minWidth: f.valor ? 2 : 0, background: 'var(--s1)' }} />
            <span className="cifra">{numero(f.valor)}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}

/** Correos por día. El teclado y el puntero muestran el mismo detalle. */
export function ColumnasPorDia({ dias }) {
  const [i, setI] = useState(null);
  const maximo = Math.max(1, ...dias.map((d) => d.total));
  const paso = [1, 2, 5, 10, 20, 25, 50, 100, 200, 500, 1000, 2000, 5000].find((p) => maximo / p <= 4) || Math.ceil(maximo / 4);
  const tope = Math.ceil(maximo / paso) * paso;
  const marcas = Array.from({ length: tope / paso + 1 }, (_, k) => k * paso);
  const d = i === null ? null : dias[i];
  return (
    <figure>
      <figcaption className="mb-3 min-h-5 text-sm text-suave" aria-live="polite">
        {d ? <><strong className="font-semibold text-tinta">{dia(d.day)}</strong>: {numero(d.total)} correos, {numero(d.llm)} con IA</> : 'Señala un día para ver el detalle'}
      </figcaption>
      <div className="relative ml-8 h-44">
        {marcas.map((m) => (
          <div key={m} className="absolute inset-x-0 border-t border-linea" style={{ bottom: `${(m / tope) * 100}%` }}>
            <span className="cifra absolute -left-8 -translate-y-1/2 text-xs text-suave">{numero(m)}</span>
          </div>
        ))}
        <div className="absolute inset-0 flex items-end" onMouseLeave={() => setI(null)}>
          {dias.map((x, k) => (
            <button key={x.day} type="button" aria-label={`${dia(x.day)}: ${x.total} correos, ${x.llm} con IA`}
              onMouseEnter={() => setI(k)} onFocus={() => setI(k)} onBlur={() => setI(null)}
              className="flex h-full min-w-0 flex-1 items-end justify-center px-px">
              <span className="block w-full max-w-6 rounded-t" style={{ height: `${(x.total / tope) * 100}%`, background: 'var(--s1)', opacity: i === null || i === k ? 1 : 0.4 }} />
            </button>
          ))}
        </div>
      </div>
      <div className="ml-8 mt-2 flex justify-between text-xs text-suave">
        <span>{dias[0] && dia(dias[0].day)}</span>
        {dias.length > 1 && <span>{dia(dias.at(-1).day)}</span>}
      </div>
    </figure>
  );
}
