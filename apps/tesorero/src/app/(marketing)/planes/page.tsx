import Link from "next/link";
import { Check } from "lucide-react";
import { DemoBanner, Typewriter, buttonClass, cn, uf } from "@tesorero/ui";
import { FyrServices } from "@/components/fyr-services";
import { MarketingFooter, MarketingHeader } from "@/components/marketing-header";
import { getLocale } from "@/lib/locale";
import { PLANS, PLAN_TEXT } from "@/lib/plans";
import { MESSAGES } from "./messages";

export async function generateMetadata() {
  const t = MESSAGES[await getLocale()];
  return { title: t.metaTitle };
}

export default async function Planes() {
  const locale = await getLocale();
  const t = MESSAGES[locale];
  return (
    <>
      <DemoBanner locale={locale} />
      <MarketingHeader />
      <main id="contenido" className="mx-auto max-w-6xl px-5 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-700"><Typewriter text={t.eyebrow} cursor="end" /></p>
          <h1 className="mt-2 text-4xl font-semibold tracking-tight">{t.title}</h1>
          <p className="mt-3 text-ink-muted">{t.lead}</p>
        </div>
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {PLANS.map((p) => {
            const text = PLAN_TEXT[locale][p.id];
            const featured = p.featured;
            return (
              <section key={p.id} aria-labelledby={`plan-${p.id}`}
                className={cn("flex flex-col rounded-2xl border p-6", featured ? "border-forest-900 bg-forest-900 text-white shadow-[var(--shadow-pop)]" : "border-line bg-white")}>
                <div className="flex items-center justify-between">
                  <h2 id={`plan-${p.id}`} className="text-lg font-semibold">{text.name}</h2>
                  {featured ? <span className="rounded-full bg-mint-500 px-2.5 py-0.5 text-xs font-semibold text-forest-900">{t.featured}</span> : null}
                </div>
                <p className={cn("mt-1 text-sm", featured ? "text-forest-100/80" : "text-ink-muted")}>{text.audience}</p>
                <p className="tabular mt-6 text-4xl font-semibold tracking-tight">{uf(p.uf, locale)}</p>
                <p className={cn("text-sm", featured ? "text-forest-100/70" : "text-ink-subtle")}>{text.priceNote}</p>
                {text.terms.length > 0 ? (
                  <ul aria-label={t.termsLabel(text.name)} className={cn("mt-3 space-y-1 text-xs", featured ? "text-forest-100/70" : "text-ink-subtle")}>
                    {text.terms.map((term) => (
                      <li key={term} className="flex gap-1.5">
                        <span aria-hidden>·</span>
                        {term}
                      </li>
                    ))}
                  </ul>
                ) : null}
                {/* flex-1 holds everything of variable height, so every card's button sits at the bottom. */}
                <div className="mt-6 flex-1">
                  <ul className="space-y-3 text-sm">
                    {text.features.map((f) => (
                      <li key={f} className="flex gap-2">
                        <Check className={cn("mt-0.5 h-4 w-4 shrink-0", featured ? "text-mint-500" : "text-mint-700")} aria-hidden />
                        {f}
                      </li>
                    ))}
                  </ul>
                  {p.quote ? (
                    <Link href="/cotizador" className="mt-5 block text-sm font-medium text-forest-700 underline-offset-4 hover:underline">
                      {t.quoteLink}
                    </Link>
                  ) : null}
                </div>
                <Link href={`/registro?plan=${p.id}`} className={buttonClass(featured ? "primary" : "secondary", "lg", "mt-8 w-full")}>
                  {t.choose(text.name)}
                </Link>
              </section>
            );
          })}
        </div>
        <p className="mt-8 text-center text-xs text-ink-subtle">
          {t.prototypeNote}
        </p>

        <section aria-labelledby="cotiza" className="mt-14 flex flex-col items-start justify-between gap-6 rounded-2xl border border-line bg-white p-6 sm:flex-row sm:items-center sm:p-8">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-700">{t.quoteBlock.eyebrow}</p>
            <h2 id="cotiza" className="mt-2 text-2xl font-semibold tracking-tight">{t.quoteBlock.title}</h2>
            <p className="mt-1 text-ink-muted">{t.quoteBlock.lead}</p>
          </div>
          <Link href="/cotizador" className={buttonClass("primary", "lg", "shrink-0")}>{t.quoteBlock.cta}</Link>
        </section>
      </main>
      <FyrServices />
      <MarketingFooter />
    </>
  );
}
