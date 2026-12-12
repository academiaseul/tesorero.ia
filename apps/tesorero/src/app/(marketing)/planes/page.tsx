import Link from "next/link";
import { Check } from "lucide-react";
import { DemoBanner, Typewriter, buttonClass, cn, uf } from "@tesorero/ui";
import { FyrServices } from "@/components/fyr-services";
import { MarketingFooter, MarketingHeader } from "@/components/marketing-header";
import { PLANS } from "@/lib/plans";

export const metadata = { title: "Planes" };

export default function Planes() {
  return (
    <>
      <DemoBanner />
      <MarketingHeader />
      <main id="contenido" className="mx-auto max-w-6xl px-5 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-700"><Typewriter text="Planes" cursor="end" /></p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">Un plan para cada etapa de tu negocio</h1>
          <p className="mt-3 text-ink-muted">Todos incluyen la revisión de un contador de FyR. Valores mensuales en UF.</p>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {PLANS.map((p, i) => {
            const featured = "featured" in p && p.featured;
            return (
              <section key={p.id} aria-labelledby={`plan-${p.id}`}
                className={cn("flex flex-col rounded-2xl border p-6", featured ? "border-forest-900 bg-forest-900 text-white shadow-[var(--shadow-pop)]" : "border-line bg-white")}>
                <div className="flex items-center justify-between">
                  <h2 id={`plan-${p.id}`} className="text-lg font-semibold">{p.name}</h2>
                  {featured ? <span className="rounded-full bg-mint-500 px-2.5 py-0.5 text-xs font-semibold text-forest-900">Más elegido</span> : null}
                </div>
                <p className={cn("mt-1 text-sm", featured ? "text-forest-100/80" : "text-ink-muted")}>{p.audience}</p>
                <p className="tabular mt-6 text-4xl font-semibold tracking-tight">{uf(p.uf)}</p>
                <p className={cn("text-sm", featured ? "text-forest-100/70" : "text-ink-subtle")}>
                  {"vatExempt" in p && p.vatExempt ? "al mes · exento de IVA" : "al mes · valor referencial"}
                </p>
                <ul className="mt-6 flex-1 space-y-3 text-sm">
                  {p.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className={cn("mt-0.5 h-4 w-4 shrink-0", featured ? "text-mint-500" : "text-mint-700")} aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link href={`/registro?plan=${p.id}`} className={buttonClass(featured ? "primary" : "secondary", "lg", "mt-8 w-full")}>
                  Elegir {p.name}
                </Link>
                {"quote" in p && p.quote ? (
                  <Link href="/cotizador" className="mt-3 text-center text-sm font-medium text-forest-700 underline-offset-4 hover:underline">
                    Agrega remuneraciones u otros servicios: cotiza en línea
                  </Link>
                ) : null}
              </section>
            );
          })}
        </div>
        <p className="mt-8 text-center text-xs text-ink-subtle">
          Prototipo: los valores de los planes Pyme y Pyme Plus son referenciales y están pendientes de definición comercial.
        </p>

        <section aria-labelledby="cotiza" className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl border border-line bg-white p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-700">Cotizador FyR</p>
            <h2 id="cotiza" className="mt-2 text-2xl font-semibold tracking-tight">¿Tienes trabajadores o necesitas un trámite?</h2>
            <p className="mt-1 text-ink-muted">Suma remuneraciones, Previred, F22, finiquitos y más. Ves el total al instante.</p>
          </div>
          <Link href="/cotizador" className={buttonClass("primary", "lg", "shrink-0")}>Armar mi cotización</Link>
        </section>
      </main>
      <FyrServices />
      <MarketingFooter />
    </>
  );
}
