import Link from "next/link";
import {
  ArrowRight, BadgeCheck, Bot, FileCheck2, FileText, Lock, ShieldCheck, Sparkles, UsersRound,
} from "lucide-react";
import { DemoBanner, buttonClass, clp } from "@tesorero/ui";
import { MarketingFooter, MarketingHeader } from "@/components/marketing-header";

const PILLARS = [
  { icon: FileCheck2, title: "Impuestos", text: "Tu F29 preparado cada mes, explicado en simple." },
  { icon: Sparkles, title: "Asistente IA", text: "Pregunta cuánto vendiste o cuánto IVA pagas, a cualquier hora." },
  { icon: UsersRound, title: "Tu contador", text: "Un profesional de FyR revisa y aprueba todo." },
];

const STEPS = [
  { n: "01", title: "Tus documentos llegan solos", text: "Sincronizamos tus facturas y boletas, y subes lo que falte desde el celular." },
  { n: "02", title: "La IA ordena y prepara", text: "Clasificamos tus movimientos y armamos el borrador de tus impuestos del mes." },
  { n: "03", title: "Tu contador revisa y aprueba", text: "Un profesional de FyR valida cada cifra antes de que declares. Siempre." },
];

const TRUST = [
  { icon: BadgeCheck, title: "La IA propone, tu contador decide", text: "Ningún impuesto se declara sin la aprobación de un profesional." },
  { icon: FileText, title: "Cada cifra con respaldo", text: "Cada línea del F29 se puede rastrear hasta el documento que la originó." },
  { icon: Lock, title: "Tus datos, solo tuyos", text: "Aislamiento por empresa en la base de datos y registro de cada acceso." },
  { icon: ShieldCheck, title: "Nunca pedimos tu clave", text: "En este prototipo no se solicitan claves del SII ni datos bancarios." },
];

export default function Landing() {
  return (
    <>
      <DemoBanner />
      <MarketingHeader dark />
      <main id="contenido">
        {/* Hero */}
        <section className="relative overflow-hidden bg-forest-900 text-white">
          <div aria-hidden className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-mint-500/10 blur-3xl" />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 lg:grid-cols-[1.1fr_1fr] lg:pt-20">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mint-500">Contabilidad simplificada</p>
              <h1 className="mt-4 text-4xl font-semibold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
                Dedícate a crecer.<br />Nosotros a tus números.
              </h1>
              <p className="mt-5 max-w-xl text-lg text-forest-100/90">
                Gestiona tus ingresos, gastos e impuestos en un solo lugar, con inteligencia artificial y el respaldo de contadores expertos.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link href="/registro" className={buttonClass("primary", "lg")}>
                  Comienza tu contabilidad <ArrowRight className="h-4 w-4" aria-hidden />
                </Link>
                <Link href="/ingresar" className="text-sm font-medium text-mint-400 underline-offset-4 hover:underline">
                  Ver la demo
                </Link>
              </div>
              <p className="mt-6 text-sm text-forest-100/80">
                <strong className="text-white">Desde 1,5 UF al mes</strong> · Con el respaldo de FyR Consultores y Auditores
              </p>
            </div>
            <ProductPreview />
          </div>
          <div className="relative mx-auto grid max-w-6xl gap-3 px-5 pb-16 sm:grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl border border-white/10 bg-white/[0.04] p-5">
                <Icon className="h-5 w-5 text-mint-500" aria-hidden />
                <p className="mt-3 font-semibold">{title}</p>
                <p className="mt-1 text-sm text-forest-100/80">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mint-700">Cómo funciona</p>
          <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Del documento suelto a tus impuestos al día, sin digitar.
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.n} className="rounded-2xl border border-line bg-white p-6">
                <span className="tabular text-sm font-semibold text-mint-700">{s.n}</span>
                <p className="mt-3 text-lg font-semibold">{s.title}</p>
                <p className="mt-2 text-sm text-ink-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Trust */}
        <section className="border-y border-line bg-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mint-700">Tecnología con criterio profesional</p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl">La IA hace la primera pasada. Un contador aprueba todo.</h2>
              <p className="mt-4 text-ink-muted">
                Tesorero.ai combina la experiencia de FyR Consultores y Auditores con tecnología que elimina la digitación,
                para que tengas atención personal sin pagar por horas de trabajo manual.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {TRUST.map(({ icon: Icon, title, text }) => (
                <div key={title} className="rounded-2xl bg-canvas p-5">
                  <Icon className="h-5 w-5 text-forest-700" aria-hidden />
                  <p className="mt-3 font-semibold">{title}</p>
                  <p className="mt-1 text-sm text-ink-muted">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Vision */}
        <section className="bg-forest-900 text-white">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-mint-500">Nuestra visión · 2027–2030</p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Hecho en Chile.<br />Pensado para el mundo.</h2>
            <p className="mt-4 max-w-2xl text-forest-100/90">
              Transformar la contabilidad y la gestión financiera combinando excelencia profesional, inteligencia artificial y tecnología de clase mundial.
            </p>
            <dl className="mt-10 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
              {[["01", "Excelencia profesional"], ["02", "Tecnología nativa en IA"], ["03", "Escalabilidad global"]].map(([n, t]) => (
                <div key={n}>
                  <dt className="tabular text-2xl font-semibold text-mint-500">{n}</dt>
                  <dd className="mt-1 text-sm">{t}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-5 py-20 text-center">
          <h2 className="text-3xl font-semibold tracking-tight">Ordena tu contabilidad este mes.</h2>
          <p className="mt-3 text-ink-muted">Planes desde 1,5 UF mensuales. Sin contratos de permanencia.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/registro" className={buttonClass("primary", "lg")}>Comienza tu contabilidad</Link>
            <Link href="/planes" className={buttonClass("secondary", "lg")}>Ver planes</Link>
          </div>
        </section>
      </main>
      <MarketingFooter />
    </>
  );
}

/** Illustrative product preview with static, clearly fictitious figures. */
function ProductPreview() {
  const bars = [[42, 22], [52, 28], [44, 24], [68, 40], [60, 33], [86, 50]];
  return (
    <div aria-hidden className="rounded-2xl border border-white/10 bg-white p-4 text-forest-900 shadow-[var(--shadow-pop)] sm:p-5">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-ink-subtle">Mi Empresa Demo SpA</p>
          <p className="font-semibold">Diciembre 2026</p>
        </div>
        <span className="rounded-full bg-mint-100 px-2.5 py-1 text-xs font-medium text-mint-700">F29 al día</span>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {[["Ingresos", 2_100_000], ["Gastos", 600_000], ["Resultado", 1_500_000]].map(([l, v]) => (
          <div key={l} className="rounded-xl border border-line p-3">
            <p className="text-[11px] text-ink-subtle">{l}</p>
            <p className="tabular mt-1 text-sm font-semibold sm:text-base">{clp(v as number)}</p>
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
          Para noviembre, tu F29 estimado es <strong>{clp(182_340)}</strong>. María, tu contadora, ya lo está revisando.
        </p>
      </div>
    </div>
  );
}
