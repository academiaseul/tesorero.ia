import Link from "next/link";
import { Logo } from "@tesorero/ui";
import { LangSwitch } from "@/components/lang-switch";
import { getLocale } from "@/lib/locale";
import { PLANS, type PlanId } from "@/lib/plans";
import { MESSAGES } from "./messages";
import { RegisterForm } from "./register-form";

export async function generateMetadata() {
  const t = MESSAGES[await getLocale()];
  return { title: t.metaTitle };
}

export default async function Registro({ searchParams }: { searchParams: Promise<{ plan?: string }> }) {
  const { plan } = await searchParams;
  const locale = await getLocale();
  const t = MESSAGES[locale];
  const initial = (PLANS.some((p) => p.id === plan) ? plan : "esencial") as PlanId;
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.2fr]">
      <aside className="hidden bg-forest-900 p-10 text-white lg:flex lg:flex-col lg:justify-between">
        <Link href="/" aria-label={t.backHome}><Logo inverted /></Link>
        <div>
          <p className="text-3xl font-semibold leading-tight tracking-tight">{t.tagline}</p>
          <ol className="mt-8 space-y-4 text-sm text-forest-100/90">
            {t.steps.map((step, i) => (
              <li key={step}><span className="font-semibold text-mint-500">{i + 1}.</span> {step}</li>
            ))}
          </ol>
        </div>
        <p className="text-xs text-forest-100/60">{t.prototype}</p>
      </aside>
      <main id="contenido" className="px-5 py-10 sm:px-10">
        <div className="mx-auto max-w-lg">
          <div className="flex items-center justify-between gap-4 lg:justify-end">
            <Link href="/" className="lg:hidden" aria-label={t.backHome}><Logo /></Link>
            <LangSwitch locale={locale} />
          </div>
          <h1 className="mt-8 text-3xl font-semibold tracking-tight">{t.title}</h1>
          <p className="mt-2 text-sm text-ink-muted">
            {t.lead} <strong>{t.noSii}</strong>
          </p>
          <p className="mt-2 text-sm text-ink-muted">
            {t.quoteQuestion} <Link href="/cotizador" className="font-medium text-forest-700 underline underline-offset-4">{t.quoteLink}</Link>.
          </p>
          <RegisterForm initialPlan={initial} locale={locale} />
        </div>
      </main>
    </div>
  );
}
