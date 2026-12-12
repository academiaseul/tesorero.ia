import { Calculator, FileCheck2, Percent, Gavel, Mail, Phone, TrendingUp, UsersRound } from "lucide-react";
import { FYR_CONTACT, FYR_SERVICES } from "@/lib/fyr";

const ICONS = {
  contabilidad: Calculator,
  tributaria: Percent,
  remuneraciones: UsersRound,
  sii: Gavel,
  declaraciones: FileCheck2,
  fiscalizaciones: TrendingUp,
} as const;

/** FyR's broader services, for companies that outgrow the simplified plan. */
export function FyrServices({ className = "" }: { className?: string }) {
  return (
    <section aria-labelledby="fyr-servicios" className={`bg-forest-900 text-white ${className}`}>
      <div className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-500">Empresas medianas y grandes</p>
            <h2 id="fyr-servicios" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">¿Tu empresa necesita más?</h2>
            <p className="mt-4 max-w-md text-forest-100/80">
              {FYR_CONTACT.legalName} acompaña también a empresas de mayor complejidad, con servicios a la medida.
            </p>
            <div className="mt-8 flex flex-wrap gap-2.5 text-sm">
              <a href={`tel:${FYR_CONTACT.phone}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 transition hover:border-mint-400 hover:text-mint-300">
                <Phone className="h-4 w-4" aria-hidden /> {FYR_CONTACT.phoneLabel}
              </a>
              <a href={`mailto:${FYR_CONTACT.email}`}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 transition hover:border-mint-400 hover:text-mint-300">
                <Mail className="h-4 w-4" aria-hidden /> {FYR_CONTACT.email}
              </a>
            </div>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {FYR_SERVICES.map((s) => {
              const Icon = ICONS[s.key];
              return (
                <li key={s.key} className="bg-forest-900 p-5 transition-colors hover:bg-forest-800">
                  <Icon className="h-5 w-5 text-mint-500" aria-hidden />
                  <p className="mt-3 text-sm font-medium leading-snug">{s.title}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
