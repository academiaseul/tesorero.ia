import { Calculator, FileCheck2, Percent, Gavel, Mail, MapPin, Phone, TrendingUp, UsersRound } from "lucide-react";
import { FYR_CONTACT, FYR_SERVICES, FYR_SERVICE_KEYS } from "@/lib/fyr";
import type { Dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { FyrLogo } from "./co-brand";

const ICONS = {
  contabilidad: Calculator,
  tributaria: Percent,
  remuneraciones: UsersRound,
  sii: Gavel,
  declaraciones: FileCheck2,
  fiscalizaciones: TrendingUp,
} as const;

const T = {
  es: {
    eyebrow: "Empresas medianas y grandes",
    title: "¿Tu empresa necesita más?",
    lead: `${FYR_CONTACT.legalName} acompaña también a empresas de mayor complejidad, con servicios a la medida.`,
    call: `Llamar a FyR al ${FYR_CONTACT.phoneLabel}`,
    mail: `Escribir a FyR a ${FYR_CONTACT.email}`,
    map: `Ver la oficina de FyR en Google Maps: ${FYR_CONTACT.address} (se abre en otra pestaña)`,
  },
  en: {
    eyebrow: "Mid-size and large companies",
    title: "Does your company need more?",
    lead: `${FYR_CONTACT.legalName} also works with more complex companies, with tailored services.`,
    call: `Call FyR at ${FYR_CONTACT.phoneLabel}`,
    mail: `Email FyR at ${FYR_CONTACT.email}`,
    map: `See FyR's office on Google Maps: ${FYR_CONTACT.address} (opens in a new tab)`,
  },
} satisfies Dict<unknown>;

/** FyR's broader services, for companies that outgrow the simplified plan. */
export async function FyrServices({ className = "" }: { className?: string }) {
  const locale = await getLocale();
  const t = T[locale];
  return (
    <section aria-labelledby="fyr-servicios" className={`bg-forest-900 text-white ${className}`}>
      <div className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.6fr]">
          <div>
            <FyrLogo inverted className="mb-6 text-lg" />
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-500">{t.eyebrow}</p>
            <h2 id="fyr-servicios" className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">{t.title}</h2>
            <p className="mt-4 max-w-md text-forest-100/80">{t.lead}</p>
            <div className="mt-8 flex flex-wrap gap-2.5 text-sm">
              <a href={`tel:${FYR_CONTACT.phone}`} aria-label={t.call}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 transition hover:border-mint-400 hover:text-mint-300">
                <Phone className="h-4 w-4" aria-hidden /> {FYR_CONTACT.phoneLabel}
              </a>
              <a href={`mailto:${FYR_CONTACT.email}`} aria-label={t.mail}
                className="inline-flex items-center gap-2 rounded-full border border-white/20 px-4 py-2 transition hover:border-mint-400 hover:text-mint-300">
                <Mail className="h-4 w-4" aria-hidden /> {FYR_CONTACT.email}
              </a>
            </div>
            <a href={FYR_CONTACT.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label={t.map}
              className="mt-4 flex max-w-md items-start gap-2 text-sm text-forest-100/80 transition hover:text-mint-300">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mint-500" aria-hidden />
              <span className="underline decoration-white/25 underline-offset-4">{FYR_CONTACT.address}</span>
            </a>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
            {FYR_SERVICE_KEYS.map((key) => {
              const Icon = ICONS[key];
              return (
                <li key={key} className="bg-forest-900 p-5 transition-colors hover:bg-forest-800">
                  <Icon className="h-5 w-5 text-mint-500" aria-hidden />
                  <p className="mt-3 text-sm font-medium leading-snug">{FYR_SERVICES[locale][key]}</p>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
