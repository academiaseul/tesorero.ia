import Link from "next/link";
import { Newsreader } from "next/font/google";
import {
  BadgeCheck, Bot, Database, Eye, FileCheck2, KeyRound, Lock, ScrollText, ShieldCheck, Sparkles, UsersRound,
} from "lucide-react";
import { DemoBanner, Typewriter, buttonClass, clp } from "@tesorero/ui";
import { MarketingFooter, MarketingHeader } from "@/components/marketing-header";
import { MagneticPill } from "@/components/magnetic-pill";
import { ParticleField } from "@/components/particle-field";

const serif = Newsreader({ subsets: ["latin"], weight: ["400", "500"], display: "swap" });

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

const SECURITY = [
  { icon: Database, tag: "Aislamiento", title: "Cada empresa, separada en la base de datos",
    text: "La separación la impone la propia base de datos, no solo la aplicación. Ni la administración de la plataforma puede ver tus libros." },
  { icon: KeyRound, tag: "Credenciales", title: "Nunca pedimos tus claves",
    text: "No solicitamos tu clave tributaria del SII, Clave Única ni datos de acceso bancario." },
  { icon: Eye, tag: "Solo lectura", title: "Integraciones que solo leen",
    text: "Las conexiones traen tus documentos, pero ninguna puede declarar, firmar ni pagar en tu nombre." },
  { icon: ScrollText, tag: "Trazabilidad", title: "Registro que no se puede borrar",
    text: "Cada acceso y aprobación queda registrado: quién, qué y cuándo. El registro no se puede editar ni eliminar." },
  { icon: BadgeCheck, tag: "Control profesional", title: "La IA propone, FyR decide",
    text: "Cada cifra sale de un motor de cálculo verificable y un contador de FyR la aprueba antes de declarar." },
  { icon: Lock, tag: "Privacidad", title: "Diseñado conforme a la Ley 21.719",
    text: "Conexiones cifradas, acceso mínimo necesario y tus datos usados solo para tu contabilidad." },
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
            <a href="#seguridad"
              className="mb-8 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/[0.04] py-1.5 pl-1.5 pr-4 text-sm text-white/80 backdrop-blur transition hover:border-mint-400/50 hover:text-white">
              <span className="rounded-full bg-mint-500 px-2 py-0.5 text-xs font-semibold text-forest-950">FyR</span>
              Powered by FyR · Seguridad y privacidad para tu empresa
              <ShieldCheck className="h-4 w-4 text-mint-400" aria-hidden />
            </a>
            <p className={`font-mono text-xs uppercase tracking-[0.24em] text-mint-400/90`}>
              <Typewriter text="Contabilidad simplificada · Chile" speed={45} cursor="end" cursorClassName="bg-mint-400" />
            </p>
            <h1 className={`${serif.className} mt-6 max-w-4xl text-5xl leading-[1.02] tracking-[-0.01em] sm:text-7xl lg:text-[5.5rem]`}>
              Dedícate a crecer.<br />Nosotros a tus números.
            </h1>
            <p className="mt-7 max-w-xl text-base text-white/70 sm:text-lg">
              <Typewriter
                text="Ingresos, gastos e impuestos en un solo lugar, con inteligencia artificial y la firma de contadores expertos de FyR."
                delay={1500} speed={18} maxDuration={2600} cursorClassName="bg-white/60"
              />
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <MagneticPill href="/registro" label="Comienza tu contabilidad" />
              <MagneticPill href="/ingresar" label="Ver la demo" icon="up-right" />
            </div>
            <div className={`font-mono mt-12 flex flex-wrap gap-x-8 gap-y-2 border-t border-white/10 pt-5 text-[11px] uppercase tracking-[0.2em] text-white/45`}>
              <span>F29 · IVA · Honorarios</span>
              <Link href="/cotizador" className="underline decoration-white/25 underline-offset-4 transition hover:text-mint-400 hover:decoration-mint-400">Desde 1,5 UF / mes · Cotizar</Link>
              <span>Datos aislados por empresa</span>
              <span>Powered by FyR</span>
            </div>
          </div>
        </section>

        {/* Pillars */}
        <section className="bg-[#050b09] text-white">
          <div className="mx-auto grid max-w-6xl gap-px overflow-hidden border-y border-white/10 bg-white/10 sm:grid-cols-3">
            {PILLARS.map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-[#050b09] p-7">
                <Icon className="h-5 w-5 text-mint-500" aria-hidden />
                <p className="mt-4 font-semibold">{title}</p>
                <p className="mt-1 text-sm text-white/60">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Product */}
        <section className="bg-forest-900 text-white">
          <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-20 lg:grid-cols-[1fr_1.1fr]">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-500"><Typewriter text="Tu negocio en una pantalla" /></p>
              <h2 className={`${serif.className} mt-3 text-4xl leading-tight sm:text-5xl`}>Claridad mensual, sin planillas.</h2>
              <p className="mt-4 max-w-md text-forest-100/80">
                Ves cuánto vendiste, cuánto gastaste y cuánto pagarás de impuestos, explicado en simple y revisado por tu contador.
              </p>
            </div>
            <ProductPreview />
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto max-w-6xl px-5 py-20">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-700"><Typewriter text="Cómo funciona" /></p>
          <h2 className="mt-2 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Del documento suelto a tus impuestos al día, sin digitar.
          </h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {STEPS.map((s, i) => (
              <li key={s.n} className="rounded-2xl border border-line bg-white p-6">
                <span className="tabular text-sm font-semibold text-mint-700">{s.n}</span>
                <p className="mt-3 text-lg font-semibold">{s.title}</p>
                <p className="mt-2 text-sm text-ink-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Security & privacy — powered by FyR */}
        <section id="seguridad" className="scroll-mt-16 bg-[#050b09] text-white">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-[1fr_1.5fr]">
            <div className="lg:sticky lg:top-24 lg:self-start">
              <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-400"><Typewriter text="Powered by FyR" cursor="end" cursorClassName="bg-mint-400" /></p>
              <h2 className={`${serif.className} mt-4 text-4xl leading-[1.05] sm:text-5xl`}>Seguridad y privacidad para tu empresa.</h2>
              <p className="mt-5 max-w-md text-white/65">
                Tesorero.ai combina la experiencia de FyR Consultores y Auditores con tecnología que elimina la digitación. Tu información se trata con el mismo criterio que una auditoría.
              </p>
              <FyrSeal className="mt-8" />
            </div>
            <ul className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2">
              {SECURITY.map(({ icon: Icon, tag, title, text }, i) => (
                <li key={tag} className="group relative bg-[#050b09] p-6 transition-colors duration-300 hover:bg-[#0a1611]">
                  <div className="flex items-center justify-between">
                    <span className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.03] text-mint-400 transition-colors group-hover:border-mint-400/40">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/35">
                      {String(i + 1).padStart(2, "0")} · {tag}
                    </span>
                  </div>
                  <p className="mt-5 font-semibold">{title}</p>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">{text}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Vision */}
        <section className="bg-forest-900 text-white">
          <div className="mx-auto max-w-6xl px-5 py-20">
            <p className="font-mono text-xs uppercase tracking-[0.2em] text-mint-500"><Typewriter text="Nuestra visión · 2027–2030" /></p>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">Hecho en Chile.<br />Pensado para el mundo.</h2>
            <p className="mt-4 max-w-2xl text-forest-100/90">
              Transformar la contabilidad y la gestión financiera combinando excelencia profesional, inteligencia artificial y tecnología de clase mundial.
            </p>
            <dl className="mt-10 grid gap-6 border-t border-white/10 pt-8 sm:grid-cols-3">
              {[["01", "Excelencia profesional"], ["02", "Tecnología nativa en IA"], ["03", "Escalabilidad global"]].map(([n, t], i) => (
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
          <p className="mt-3 text-ink-muted">Planes desde 1,5 UF mensuales, exentos de IVA. Arma tu cotización en un minuto.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/registro" className={buttonClass("primary", "lg")}>Comienza tu contabilidad</Link>
            <Link href="/cotizador" className={buttonClass("secondary", "lg")}>Cotiza en línea</Link>
            <Link href="/planes" className={buttonClass("ghost", "lg")}>Ver planes</Link>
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

/** "Powered by FyR" seal: who stands behind every figure. */
function FyrSeal({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.03] p-4 ${className}`}>
      <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-mint-500 font-semibold tracking-tight text-forest-950">
        FyR
      </span>
      <div className="min-w-0">
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-mint-400/80">Powered by</p>
        <p className="font-semibold">FyR Consultores y Auditores</p>
        <p className="text-sm text-white/55">Supervisión profesional de cada cierre</p>
      </div>
      <ShieldCheck className="ml-auto h-5 w-5 shrink-0 text-mint-400" aria-hidden />
    </div>
  );
}
