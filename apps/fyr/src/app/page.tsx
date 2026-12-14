import { Callout } from "@tesorero/ui";

/**
 * Sprint 0 placeholder for the renewed FyR website. The content, claims and brand usage
 * require FyR's approval before Sprint 1 builds the real site. Service lines below are
 * structure only, taken from FyR's public positioning.
 */
const LINES = [
  { title: "Urgencias SII", text: "Anotaciones, facturación bloqueada, rectificatorias y fiscalizaciones." },
  { title: "Contabilidad y tributación", text: "Contabilidad mensual, estados financieros, F29 y F22." },
  { title: "Laboral y remuneraciones", text: "Liquidaciones, imposiciones, contratos y finiquitos." },
  { title: "Término de giro", text: "Regularización previa, reconstrucción contable y continuidad." },
];

export default function Home() {
  return (
    <main className="mx-auto max-w-5xl px-5 py-16">
      <Callout tone="warn" title="Borrador estructural — Sprint 0">
        Este sitio es un esqueleto técnico. Textos, marca y afirmaciones deben ser aprobados por FyR antes de diseñarlo (Sprint 1).
      </Callout>
      <p className="mt-12 text-xs font-semibold uppercase tracking-[0.18em] text-mint-700">FyR Consultores y Auditores</p>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">Atención directa y prioridad en urgencias.</h1>
      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {LINES.map((l) => (
          <section key={l.title} className="rounded-2xl border border-line bg-white p-6">
            <h2 className="font-semibold">{l.title}</h2>
            <p className="mt-1 text-sm text-ink-muted">{l.text}</p>
          </section>
        ))}
      </div>
    </main>
  );
}
