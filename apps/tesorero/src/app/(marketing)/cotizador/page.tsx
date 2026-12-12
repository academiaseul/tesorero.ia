import Link from "next/link";
import { Check, Info, ShieldCheck } from "lucide-react";
import { Typewriter } from "@tesorero/ui";
import { MarketingFooter, MarketingHeader } from "@/components/marketing-header";
import { FyrServices } from "@/components/fyr-services";
import { getLocale } from "@/lib/locale";
import { PLAN, PLAN_INCLUDES, PLAN_REQUIREMENTS, decodeQuote, ufc } from "@/lib/quote";
import { Cotizador } from "./cotizador";
import { MESSAGES } from "./messages";

export async function generateMetadata() {
  const t = MESSAGES[await getLocale()];
  return { title: t.metaTitle, description: t.metaDescription };
}

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function CotizadorPage({ searchParams }: Props) {
  const locale = await getLocale();
  // A shared link (e.g. /cotizador?rem=12&prev=1&dt=1) opens with that quote already filled in.
  const initial = decodeQuote(await searchParams);
  const t = MESSAGES[locale];
  return (
    <>
      <div className="print:hidden">
        {/* Not the generic "datos ficticios" banner: prices and FyR's channels on this page are real. */}
        <div role="note" className="bg-forest-950 px-4 py-1.5 text-center text-xs text-mint-300">{t.banner}</div>
        <MarketingHeader dark />
      </div>
      <main id="contenido">
        <section className="bg-forest-900 text-white print:hidden">
          <div className="mx-auto grid max-w-6xl gap-10 px-5 pb-14 pt-12 lg:grid-cols-[1.1fr_1fr] lg:items-end">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-500">
                <Typewriter text={t.eyebrow} cursor="hide" cursorClassName="bg-mint-500" />
              </p>
              <h1 className="mt-4 text-4xl font-semibold leading-[1.05] tracking-tight sm:text-5xl">{t.title}</h1>
              <p className="mt-4 max-w-lg text-forest-100/80">{t.lead}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className="rounded-full bg-mint-500 px-4 py-2 text-lg font-semibold text-forest-950">
                  {t.planChip} · {t.from} {ufc(PLAN.price, locale)} <span className="text-sm font-medium">{t.perMonth}</span>
                </span>
                <span className="inline-flex items-center gap-1.5 text-sm text-forest-100/80">
                  <ShieldCheck className="h-4 w-4 text-mint-500" aria-hidden /> {t.vatExempt}
                </span>
              </div>
              <p className="mt-4 flex max-w-lg items-start gap-2 text-xs text-forest-100/70">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mint-500" aria-hidden /> {t.ufExplain}
              </p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <p className="font-semibold">{t.includesTitle(t.planChip)}</p>
              <ul className="mt-3 space-y-2 text-sm text-forest-100/85">
                {PLAN_INCLUDES[locale].map((i) => (
                  <li key={i} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-mint-500" aria-hidden />{i}</li>
                ))}
              </ul>
              <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.16em] text-white/60">{t.requirements}</p>
              <dl className="mt-2 space-y-2 text-xs">
                {PLAN_REQUIREMENTS[locale].map((r) => (
                  <div key={r.label}>
                    <dt className="font-medium text-white">{r.label}</dt>
                    <dd className="text-white/70">{r.hint}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-xs text-white/70">{t.planScope}</p>
              <Link href="/planes" className="mt-3 inline-block text-xs font-medium text-mint-300 underline underline-offset-4 hover:text-mint-100">
                {t.allPlans}
              </Link>
            </div>
          </div>
        </section>

        <Cotizador locale={locale} initial={initial} />

        <div className="print:hidden"><FyrServices /></div>
      </main>
      {/* Bottom padding keeps the mobile total bar from covering the footer's last row. */}
      <div className="print:hidden"><MarketingFooter className="pb-20 lg:pb-0" /></div>
    </>
  );
}
