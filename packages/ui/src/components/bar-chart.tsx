import { clp } from "../format";

export type BarDatum = { label: string; a: number; b: number };

/**
 * Paired bar chart (ingresos vs gastos). Plain SVG: no chart library, accessible table
 * fallback for screen readers.
 */
export function PairedBarChart({ data, aLabel, bLabel, height = 180 }: {
  data: BarDatum[]; aLabel: string; bLabel: string; height?: number;
}) {
  const max = Math.max(1, ...data.flatMap((d) => [d.a, d.b]));
  const slot = 100 / data.length;
  const barW = Math.min(9, slot * 0.28);
  return (
    <figure>
      <svg viewBox={`0 0 100 ${height / 3}`} preserveAspectRatio="none" className="h-44 w-full" aria-hidden="true">
        {data.map((d, i) => {
          const h = height / 3 - 2;
          const x = i * slot + slot / 2;
          const ha = (Math.max(0, d.a) / max) * h;
          const hb = (Math.max(0, d.b) / max) * h;
          return (
            <g key={d.label}>
              <rect x={x - barW - 0.4} y={h - ha + 1} width={barW} height={ha} rx="0.8" fill="#1f7a5a" />
              <rect x={x + 0.4} y={h - hb + 1} width={barW} height={hb} rx="0.8" fill="#a6dcc4" />
            </g>
          );
        })}
      </svg>
      <div className="mt-2 grid text-center text-xs text-ink-muted" style={{ gridTemplateColumns: `repeat(${data.length}, 1fr)` }}>
        {data.map((d) => <span key={d.label}>{d.label}</span>)}
      </div>
      <figcaption className="mt-3 flex items-center gap-4 text-xs text-ink-muted">
        <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-[#1f7a5a]" />{aLabel}</span>
        <span className="inline-flex items-center gap-1.5"><i className="h-2.5 w-2.5 rounded-sm bg-[#a6dcc4]" />{bLabel}</span>
      </figcaption>
      <table className="sr-only">
        <caption>{aLabel} y {bLabel} por mes</caption>
        <thead><tr><th>Mes</th><th>{aLabel}</th><th>{bLabel}</th></tr></thead>
        <tbody>{data.map((d) => <tr key={d.label}><td>{d.label}</td><td>{clp(d.a)}</td><td>{clp(d.b)}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
