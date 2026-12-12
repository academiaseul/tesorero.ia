import { Check, ShieldCheck } from "lucide-react";
import { DemoBanner, Typewriter } from "@tesorero/ui";
import { MarketingFooter, MarketingHeader } from "@/components/marketing-header";
import { FyrServices } from "@/components/fyr-services";
import { PLAN, PLAN_INCLUDES, PLAN_REQUIREMENTS, ufc } from "@/lib/quote";
import { Cotizador } from "./cotizador";

export const metadata = {
  title: "Cotizador",
  description: "Arma tu cotización del Plan Contabilidad Simplificada de FyR: desde 1,5 UF al mes, exento de IVA.",
};

export default function CotizadorPage() {
  return (
    <>
      <div className="print:hidden">
        <DemoBanner />
        <MarketingHeader dark />
      </div>
      <main id="contenido">
        {/* Hero + plan */}
        <section className="bg-forest-900 text-white print:hidden">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-14 pt-12 lg:grid-cols-[1.1fr_1fr] lg:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-500">
                <Typewriter text="Cotizador en línea · FyR" cursor="end" cursorClassName="bg-mint-500" />
              </p>
              <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">
                Arma tu plan de contabilidad simplificada.
              </h1>
              <p className="mt-4 max-w-lg text-forest-100/80">
                Marca los servicios que necesitas y ajusta las cantidades. El total se actualiza al instante y lo puedes enviar a FyR o guardar como PDF.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-mint-500 px-4 py-2 text-lg font-semibold text-forest-950">
                  desde {ufc(PLAN.price)} <span className="text-sm font-medium">/ mes</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm text-forest-100/80">
                  <ShieldCheck className="h-4 w-4 text-mint-500" aria-hidden /> Exento de IVA · {PLAN_REQUIREMENTS[2]}
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="font-semibold">{PLAN.name} incluye</p>
              <ul className="mt-3 space-y-2 text-sm text-forest-100/85">
                {PLAN_INCLUDES.map((t) => (
                  <li key={t} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-mint-500" aria-hidden />{t}</li>
                ))}
              </ul>
              <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/50">Requisitos</p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {PLAN_REQUIREMENTS.map((r) => (
                  <li key={r} className="rounded-full border border-white/15 px-3 py-1 text-xs text-white/80">{r}</li>
                ))}
              </ul>
              <p className="mt-4 text-xs text-white/50">
                El plan aplica solo para contabilidad simplificada. Los demás servicios se contratan aparte, solo si los necesitas.
              </p>
            </div>
          </div>
        </section>

        <Cotizador />

        <div className="print:hidden"><FyrServices /></div>
      </main>
      <div className="print:hidden"><MarketingFooter /></div>
    </>
  );
}
