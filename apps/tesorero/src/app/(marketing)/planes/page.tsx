import Link from "next/link";
import { Check } from "lucide-react";
import { DemoBanner, Typewriter, buttonClass, cn, uf } from "@tesorero/ui";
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
          <h1 className="mt-2 text-4xl font-semibold tracking-tight"><Typewriter text="Un plan para cada etapa de tu negocio" delay={300} speed={35} /></h1>
          <p className="mt-3 text-ink-muted"><Typewriter text="Todos incluyen la revisión de un contador de FyR. Precio mensual en UF, más IVA." delay={900} speed={16} /></p>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {PLANS.map((p, i) => {
            const featured = "featured" in p && p.featured;
            return (
              <section key={p.id} aria-labelledby={`plan-${p.id}`}
                className={cn("flex flex-col rounded-2xl border p-6", featured ? "border-forest-900 bg-forest-900 text-white shadow-[var(--shadow-pop)]" : "border-line bg-white")}>
                <div className="flex items-center justify-between">
                  <h2 id={`plan-${p.id}`} className="text-lg font-semibold"><Typewriter text={p.name} delay={i * 200} speed={40} /></h2>
                  {featured ? <span className="rounded-full bg-mint-500 px-2.5 py-0.5 text-xs font-semibold text-forest-900">Más elegido</span> : null}
                </div>
                <p className={cn("mt-1 text-sm", featured ? "text-forest-100/80" : "text-ink-muted")}><Typewriter text={p.audience} delay={i * 200 + 300} speed={16} /></p>
                <p className="tabular mt-6 text-4xl font-semibold tracking-tight">{uf(p.uf)}</p>
                <p className={cn("text-sm", featured ? "text-forest-100/70" : "text-ink-subtle")}>al mes + IVA</p>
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
              </section>
            );
          })}
        </div>
        <p className="mt-8 text-center text-xs text-ink-subtle">
          Prototipo: los valores de los planes Pyme y Pyme Plus son referenciales y están pendientes de definición comercial.
        </p>
      </main>
      <MarketingFooter />
    </>
  );
}
