import Link from "next/link";
import { Newsreader } from "next/font/google";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Bot, FileCheck2, FileText, Lock, ShieldCheck, Sparkles, UsersRound,
} from "lucide-react";
import { DemoBanner, Typewriter, buttonClass, clp } from "@tesorero/ui";
import { MarketingFooter, MarketingHeader } from "@/components/marketing-header";
import { ParticleField } from "@/components/particle-field";

const serif = Newsreader({ subsets: ["latin"], weight: ["400", "500"], display: "swap" });

function PillLink({ href, label, icon }: { href: string; label: string; icon: React.ReactNode }) {
  return (
    <Link href={href}
      className="group inline-flex h-14 items-center gap-4 rounded-full border border-white/70 py-2 pl-6 pr-2 text-base text-white transition hover:border-mint-400 hover:bg-white/5">
      {label}
      <span className="grid h-10 w-10 place-items-center rounded-full bg-mint-500 text-forest-950 transition group-hover:translate-x-0.5">{icon}</span>
    </Link>
  );
}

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
      <div className="relative">
        <MarketingHeader overlay dark />
      </div>
      <main id="contenido">
        {/* Hero */}
        <section className="relative isolate flex min-h-[92vh] items-center overflow-hidden bg-[#050b09] text-white">
          <ParticleField className="absolute inset-0 -z-10 h-full w-full" />
          <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_20%_70%,rgba(5,11,9,0.7)_0%,rgba(5,11,9,0.2)_40%,transparent_65%)]" />
          <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-32">
            <p className={`font-mono text-xs uppercase tracking-[0.24em] text-mint-400/90`}>
              <Typewriter text="Contabilidad simplificada · Chile" speed={45} cursor="end" cursorClassName="bg-mint-400" />
            </p>
            <h1 className={`${serif.className} mt-6 max-w-4xl text-5xl leading-[1.02] tracking-[-0.01em] sm:text-7xl lg:text-[5.5rem]`}>
              <Typewriter text={"Dedícate a crecer.\nNosotros a tus números."} delay={500} speed={40} maxDuration={1100} cursorClassName="bg-mint-400" />
            </h1>
            <p className="mt-7 max-w-xl text-base text-white/70 sm:text-lg">
              <Typewriter
                text="Ingresos, gastos e impuestos en un solo lugar, con inteligencia artificial y la firma de contadores expertos de FyR."
                delay={1500} speed={18} maxDuration={2600} cursorClassName="bg-white/60"
              />
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <PillLink href="/registro" label="Comienza tu contabilidad" icon={<ArrowRight className="h-4 w-4" aria-hidden />} />
              <PillLink href="/ingresar" label="Ver la demo" icon={<ArrowUpRight className="h-4 w-4" aria-hidden />} />
            </div>
            <div className={`font-mono mt-12 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/10 pt-5 text-[11px] uppercase tracking-[0.2em] text-white/45`}>
              <span>F29 · IVA · Honorarios</span>
              <span>Desde 1,5 UF / mes</span>
              <span>Revisado por FyR Consultores y Auditores</span>
            </div>
          </div>
        </section>

        {/* Pillars */}
        <section className="bg-[#050b09] text-white">
          <div className="mx-auto grid max-w-6xl gap-px overflow-hidden border-y border-white/10 bg-white/10 sm:grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-[#050b09] p-7">
                <Icon className="h-5 w-5 text-mint-500" aria-hidden />
                <p className="mt-4 font-semibold"><Typewriter text={title} speed={30} /></p>
                <p className="mt-1 text-sm text-white/60"><Typewriter text={text} delay={300} speed={14} maxDuration={1000} /></p>
              </div>
            ))}
          </div>
        </section>

        {/* Product */}
        <section className="bg-forest-900 text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-500"><Typewriter text="Tu negocio en una pantalla" /></p>
              <h2 className={`${serif.className} mt-3 text-4xl leading-tight sm:text-5xl`}><Typewriter text="Claridad mensual, sin planillas." delay={400} speed={35} /></h2>
              <p className="mt-4 max-w-md text-forest-100/80">
                <Typewriter text="Ves cuánto vendiste, cuánto gastaste y cuánto pagarás de impuestos, explicado en simple y revisado por tu contador." delay={900} speed={14} />
              </p>
            </div>
            <ProductPreview />
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-700"><Typewriter text="Cómo funciona" /></p>
          <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            <Typewriter text="Del documento suelto a tus impuestos al día, sin digitar." delay={300} speed={30} />
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.n} className="rounded-2xl border border-line bg-white p-6">
                <span className="tabular text-sm font-semibold text-mint-700">{s.n}</span>
                <p className="mt-3 text-lg font-semibold"><Typewriter text={s.title} delay={i * 250} speed={30} /></p>
                <p className="mt-2 text-sm text-ink-muted"><Typewriter text={s.text} delay={i * 250 + 400} speed={14} maxDuration={1100} /></p>
              </li>
            ))}
          </ol>
        </section>

        {/* Trust */}
        <section className="border-y border-line bg-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-700"><Typewriter text="Tecnología con criterio profesional" /></p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight sm:text-4xl"><Typewriter text="La IA hace la primera pasada. Un contador aprueba todo." delay={300} speed={30} /></h2>
              <p className="mt-4 text-ink-muted">
                <Typewriter text="Tesorero.ai combina la experiencia de FyR Consultores y Auditores con tecnología que elimina la digitación, para que tengas atención personal sin pagar por horas de trabajo manual." delay={900} speed={12} />
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              {TRUST.map(({ icon: Icon, title, text }, i) => (
                <div key={title} className="rounded-2xl bg-canvas p-5">
                  <Icon className="h-5 w-5 text-forest-700" aria-hidden />
                  <p className="mt-3 font-semibold"><Typewriter text={title} delay={i * 200} speed={30} /></p>
                  <p className="mt-1 text-sm text-ink-muted"><Typewriter text={text} delay={i * 200 + 350} speed={14} maxDuration={1000} /></p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Vision */}
        <section className="bg-forest-900 text-white">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-500"><Typewriter text="Nuestra visión · 2027–2030" /></p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl"><Typewriter text={"Hecho en Chile.\nPensado para el mundo."} delay={300} speed={35} /></h2>
            <p className="mt-4 max-w-2xl text-forest-100/90">
              <Typewriter text="Transformar la contabilidad y la gestión financiera combinando excelencia profesional, inteligencia artificial y tecnología de clase mundial." delay={900} speed={12} />
            </p>
            <dl className="mt-10 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
              {[["01", "Excelencia profesional"], ["02", "Tecnología nativa en IA"], ["03", "Escalabilidad global"]].map(([n, t], i) => (
                <div key={n}>
                  <dt className="tabular text-2xl font-semibold text-mint-500">{n}</dt>
                  <dd className="mt-1 text-sm"><Typewriter text={t} delay={i * 250} speed={30} /></dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* CTA */}
        <section className="mx-auto max-w-6xl px-5 py-20 text-center">
          <h2 className="text-3xl font-semibold tracking-tight"><Typewriter text="Ordena tu contabilidad este mes." speed={35} /></h2>
          <p className="mt-3 text-ink-muted"><Typewriter text="Planes desde 1,5 UF mensuales. Sin contratos de permanencia." delay={700} speed={18} /></p>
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
