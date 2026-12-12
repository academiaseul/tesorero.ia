import Link from "next/link";
import { Newsreader } from "next/font/google";
import {
  BadgeCheck, Bot, Database, Eye, FileCheck2, KeyRound, Lock, ScrollText, ShieldCheck, Sparkles, UsersRound,
} from "lucide-react";
import { DemoBanner, Typewriter, buttonClass, clp } from "@tesorero/ui";
import { CoBrand } from "@/components/co-brand";
import { DotGlobe } from "@/components/dot-globe";
import { MarketingFooter, MarketingHeader } from "@/components/marketing-header";
import { MagneticPill } from "@/components/magnetic-pill";
import { ParticleField } from "@/components/particle-field";
import type { Locale } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";
import { PLAN, ufc } from "@/lib/quote";
import { MESSAGES } from "./messages";

const serif = Newsreader({ subsets: ["latin"], weight: ["400", "500"], display: "swap" });

const PILLARS = [
  { id: "taxes", icon: FileCheck2 },
  { id: "assistant", icon: Sparkles },
  { id: "accountant", icon: UsersRound },
] as const;

const STEPS = [
  { n: "01", id: "sync" },
  { n: "02", id: "ai" },
  { n: "03", id: "review" },
] as const;

const SECURITY = [
  { id: "isolation", icon: Database },
  { id: "credentials", icon: KeyRound },
  { id: "readOnly", icon: Eye },
  { id: "audit", icon: ScrollText },
  { id: "control", icon: BadgeCheck },
  { id: "privacy", icon: Lock },
] as const;

type Messages = (typeof MESSAGES)[keyof typeof MESSAGES];

export async function generateMetadata() {
  const t = MESSAGES[await getLocale()];
  // Absolute: the landing keeps the site name first, like the layout default.
  return { title: { absolute: t.metaTitle }, description: t.metaDescription };
}

export default async function Landing() {
  const locale = await getLocale();
  const t = MESSAGES[locale];
  const price = ufc(PLAN.price, locale);
  return (
    <>
      <DemoBanner locale={locale} />
      <div className="relative">
        <MarketingHeader overlay dark />
      </div>
      <main id="contenido">
        {/* Hero */}
        <section className="relative isolate flex min-h-[92vh] items-center overflow-hidden bg-[#050b09] text-white">
          <ParticleField className="absolute inset-0 -z-10 h-full w-full" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_70%,rgba(5,11,9,0.7)_0%,rgba(5,11,9,0.2)_40%,transparent_65%)]" />
          <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-32">
            <div className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-4">
              <CoBrand inverted />
              <a href="#seguridad"
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-sm text-white/80 backdrop-blur transition hover:border-mint-400/50 hover:text-white">
                {t.heroBadge}
                <ShieldCheck className="h-4 w-4 text-mint-400" aria-hidden />
              </a>
            </div>
            <p className={`font-mono text-xs uppercase tracking-[0.24em] text-mint-400/90`}>
              <Typewriter text={t.heroEyebrow} speed={45} cursor="end" cursorClassName="bg-mint-400" />
            </p>
            <h1 className={`${serif.className} mt-6 max-w-4xl text-5xl leading-[1.02] tracking-[-0.01em] sm:text-7xl lg:text-[5.5rem]`}>
              {t.heroTitle[0]}<br />{t.heroTitle[1]}
            </h1>
            <p className="mt-7 max-w-xl text-base text-white/70 sm:text-lg">
              <Typewriter
                text={t.heroLead}
                delay={1500} speed={18} maxDuration={2600} cursorClassName="bg-white/60"
              />
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <MagneticPill href="/registro" label={t.ctaStart} />
              <MagneticPill href="/ingresar" label={t.ctaDemo} icon="up-right" />
            </div>
            <div className={`font-mono mt-12 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/10 pt-5 text-[11px] uppercase tracking-[0.2em] text-white/45`}>
              <span>{t.strip.topics}</span>
              <Link href="/cotizador" className="underline decoration-white/25 underline-offset-4 transition hover:text-mint-400 hover:decoration-mint-400">{t.strip.fromPrice(price)}</Link>
              <span>{t.strip.isolated}</span>
              <span>Powered by FyR</span>
            </div>
          </div>
        </section>

        {/* Pillars */}
        <section className="bg-[#050b09] text-white">
          <div className="mx-auto grid max-w-6xl gap-px overflow-hidden border-y border-white/10 bg-white/10 sm:grid-cols-3">
            {PILLARS.map(({ id, icon: Icon }) => (
              <div key={id} className="bg-[#050b09] p-7">
                <Icon className="h-5 w-5 text-mint-500" aria-hidden />
                <p className="mt-4 font-semibold">{t.pillars[id].title}</p>
                <p className="mt-1 text-sm text-white/60">{t.pillars[id].text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Product */}
        <section className="bg-forest-900 text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-500"><Typewriter text={t.product.eyebrow} /></p>
              <h2 className={`${serif.className} mt-3 text-4xl leading-tight sm:text-5xl`}>{t.product.title}</h2>
              <p className="mt-4 max-w-md text-forest-100/80">
                {t.product.lead}
              </p>
            </div>
            <ProductPreview t={t.preview} locale={locale} />
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-700"><Typewriter text={t.how.eyebrow} /></p>
          <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            {t.how.title}
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-2xl border border-line bg-white p-6">
                <span className="tabular text-sm font-semibold text-mint-700">{s.n}</span>
                <p className="mt-3 text-lg font-semibold">{t.steps[s.id].title}</p>
                <p className="mt-2 text-sm text-ink-muted">{t.steps[s.id].text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Security & privacy — powered by FyR */}
        <section id="seguridad" className="scroll-mt-16 bg-[#050b09] text-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-[1fr_1.5fr]">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-400"><Typewriter text="Powered by FyR" cursor="end" cursorClassName="bg-mint-400" /></p>
              <h2 className={`${serif.className} mt-4 text-4xl leading-[1.05] sm:text-5xl`}>{t.security.title}</h2>
              <p className="mt-5 max-w-md text-white/65">
                {t.security.lead}
              </p>
              <FyrSeal className="mt-8" subtitle={t.sealSubtitle} />
            </div>
            <ul className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
              {SECURITY.map(({ id, icon: Icon }, i) => (
                <li key={id} className="group relative bg-[#050b09] p-6 transition-colors duration-300 hover:bg-[#0a1611]">
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-mint-400 transition-colors group-hover:border-mint-400/40">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
                      {String(i + 1).padStart(2, "0")} · {t.securityItems[id].tag}
                    </span>
                  </div>
                  <p className="mt-5 font-semibold">{t.securityItems[id].title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{t.securityItems[id].text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Vision: made in Chile, designed for the world (interactive dotted globe from Santiago) */}
        <section aria-labelledby="vision-title" className="relative isolate overflow-hidden border-t border-white/10 bg-[#050b09] text-white">
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_74%_50%,rgba(88,228,170,0.11)_0%,rgba(5,11,9,0)_55%)]" />
          <div className="mx-auto grid max-w-6xl items-center gap-6 px-5 py-20 lg:grid-cols-[1fr_1.05fr] lg:gap-10 lg:py-24">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.24em] text-mint-400/90">
                <Typewriter text={t.vision.eyebrow} cursor="end" cursorClassName="bg-mint-400" />
              </p>
              <h2 id="vision-title" className={`${serif.className} mt-5 text-5xl leading-[1.02] tracking-[-0.01em] sm:text-6xl lg:text-7xl`}>
                {t.vision.title[0]}<br /><span className="text-mint-400">{t.vision.title[1]}</span>
              </h2>
              <p className="mt-6 max-w-md text-white/70 sm:text-lg">{t.vision.lead}</p>
              <ol className="mt-10 max-w-md divide-y divide-white/10 border-y border-white/10">
                {t.vision.items.map((label, i) => (
                  <li key={label} className="flex items-baseline gap-5 py-4">
                    <span className="tabular font-mono text-xs tracking-[0.2em] text-mint-400">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-base font-medium sm:text-lg">{label}</span>
                  </li>
                ))}
              </ol>
            </div>
            <div className="relative mx-auto aspect-square w-full max-w-[560px]">
              <DotGlobe className="absolute inset-0 h-full w-full cursor-grab active:cursor-grabbing" />
              <p aria-hidden className="pointer-events-none absolute inset-x-0 bottom-1 text-center font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
                {t.vision.dragHint}
              </p>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-5 py-20 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">{t.cta.title}</h2>
          <p className="mt-3 text-ink-muted">{t.cta.lead(price)}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/registro" className={buttonClass("primary", "lg")}>{t.ctaStart}</Link>
            <Link href="/cotizador" className={buttonClass("secondary", "lg")}>{t.cta.quote}</Link>
            <Link href="/planes" className={buttonClass("ghost", "lg")}>{t.cta.plans}</Link>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </>
  );
}

/** Illustrative product preview with static, clearly fictitious figures. */
function ProductPreview({ t, locale }: { t: Messages["preview"]; locale: Locale }) {
  const bars = [[42, 22], [52, 28], [44, 24], [68, 40], [60, 33], [86, 50]];
  return (
    <div aria-hidden className="rounded-2xl border border-white/10 bg-white p-4 text-forest-900 shadow-[var(--shadow-pop)] sm:p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-ink-subtle">Mi Empresa Demo SpA</p>
          <p className="font-semibold">{t.month}</p>
        </div>
        <span className="rounded-full bg-mint-100 px-2.5 py-1 text-xs font-medium text-mint-700">{t.status}</span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[[t.income, 2_100_000], [t.expenses, 600_000], [t.result, 1_500_000]].map(([l, v]) => (
          <div key={l} className="rounded-xl border border-line p-3">
            <p className="text-[11px] text-ink-subtle">{l}</p>
            <p className="tabular mt-1 text-sm font-semibold sm:text-base">{clp(v as number, locale)}</p>
          </div>
        ))}
      </div>
      <div className="mt-4 flex h-28 items-end justify-between gap-2 rounded-xl border border-line px-4 pb-3 pt-4">
        {bars.map(([a, b], i) => (
          <div key={i} className="flex items-end gap-1">
            <span className="w-3 rounded-sm bg-[#1f7a5a]" style={{ height: `${a}px` }} />
            <span className="w-3 rounded-sm bg-[#a6dcc4]" style={{ height: `${b}px` }} />
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-start gap-3 rounded-xl bg-forest-900 p-3 text-white">
        <Bot className="mt-0.5 h-4 w-4 shrink-0 text-mint-500" />
        <p className="text-xs leading-relaxed">
          {t.note[0]}<strong>{clp(182_340, locale)}</strong>{t.note[1]}
        </p>
      </div>
    </div>
  );
}

/** "Powered by FyR" seal: who stands behind every figure. */
function FyrSeal({ className = "", subtitle }: { className?: string; subtitle: string }) {
  return (
    <div className={`flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 ${className}`}>
      <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-mint-500 font-semibold tracking-tight text-forest-950">
        FyR
      </span>
      <div className="min-w-0">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint-400/80">Powered by</p>
        <p className="font-semibold">FyR Consultores y Auditores</p>
        <p className="text-sm text-white/55">{subtitle}</p>
      </div>
      <ShieldCheck className="ml-auto h-5 w-5 shrink-0 text-mint-400" aria-hidden />
    </div>
  );
}
