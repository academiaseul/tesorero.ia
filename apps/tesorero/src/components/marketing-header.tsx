import Link from "next/link";
import { MapPin } from "lucide-react";
import { Logo, LogoMark, buttonClass } from "@tesorero/ui";
import { CoBrand } from "@/components/co-brand";
import { LangSwitch } from "@/components/lang-switch";
import { CONTACT_INBOX, FYR_CONTACT } from "@/lib/fyr";
import type { Dict } from "@/lib/i18n";
import { getLocale } from "@/lib/locale";

const T = {
  es: {
    home: "Tesorero.ai, inicio", nav: "Principal",
    security: "Seguridad", plans: "Planes", quote: "Cotizar", login: "Ingresar", start: "Comenzar", blog: "Blog",
    blurb: "Contabilidad simplificada para pymes e independientes en Chile, con el respaldo profesional de FyR Consultores y Auditores.",
    product: "Producto", quoteFull: "Cotizador FyR", signup: "Crear cuenta", contact: "Contacto",
    office: "Oficina FyR", officeLabel: "Ver la oficina de FyR en Google Maps (se abre en otra pestaña)",
    trust: "Confianza",
    trustItems: ["Nada se declara sin tu contador", "Datos aislados por empresa", "Privacidad desde el diseño; adecuación a la Ley 21.719 en curso"],
    bottom: "Prototipo con datos de empresas ficticios · precio del plan Esencial y contacto de FyR reales · © 2026 Tesorero.ai",
  },
  en: {
    home: "Tesorero.ai, home", nav: "Main",
    security: "Security", plans: "Plans", quote: "Get a quote", login: "Log in", start: "Get started", blog: "Blog",
    blurb: "Simplified accounting for small businesses and freelancers in Chile, backed by the professional team at FyR Consultores y Auditores.",
    product: "Product", quoteFull: "FyR quote builder", signup: "Create account", contact: "Contact",
    office: "FyR office", officeLabel: "See FyR's office on Google Maps (opens in a new tab)",
    trust: "Trust",
    trustItems: ["Nothing is filed without your accountant", "Each company's data kept separate", "Privacy by design; Ley 21.719 (Chile's data protection law) compliance in progress"],
    bottom: "Prototype with fictitious company data · the Essential plan price and FyR's contact details are real · © 2026 Tesorero.ai",
  },
} satisfies Dict<unknown>;

export async function MarketingHeader({ dark = false, overlay = false }: { dark?: boolean; overlay?: boolean }) {
  const locale = await getLocale();
  const t = T[locale];
  const link = dark
    ? "whitespace-nowrap rounded-lg px-1.5 py-2 text-forest-100 hover:text-white sm:px-2 lg:px-3"
    : "whitespace-nowrap rounded-lg px-1.5 py-2 text-ink-muted hover:text-forest-900 sm:px-2 lg:px-3";
  return (
    <header className={overlay ? "absolute inset-x-0 top-0 z-20" : dark ? "bg-forest-900" : "border-b border-line bg-white"}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-3 sm:px-5">
        <Link href="/" aria-label={t.home} className="shrink-0">
          <span className="md:hidden"><LogoMark inverted={dark} /></span>
          <span className="hidden md:inline"><Logo inverted={dark} /></span>
        </Link>
        <nav className="flex items-center gap-0 text-sm lg:gap-1.5" aria-label={t.nav}>
          <Link href="/#seguridad" className={`hidden lg:inline ${link}`}>{t.security}</Link>
          <Link href="/planes" className={link}>{t.plans}</Link>
          <Link href="/blog" className={`hidden lg:inline ${link}`}>{t.blog}</Link>
          <Link href="/cotizador" className={link}>{t.quote}</Link>
          <Link href="/ingresar" className={link}>{t.login}</Link>
          <span className="ml-1 hidden md:inline-flex"><Link href="/registro" className={buttonClass("primary", "sm", "whitespace-nowrap")}>{t.start}</Link></span>
          <span className="ml-1 lg:ml-2"><LangSwitch locale={locale} dark={dark} /></span>
        </nav>
      </div>
    </header>
  );
}

export async function MarketingFooter({ className = "" }: { className?: string }) {
  const t = T[await getLocale()];
  return (
    <footer className={`bg-forest-950 text-forest-100 ${className}`}>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <CoBrand inverted />
          <p className="mt-4 max-w-sm text-sm text-forest-100/80">{t.blurb}</p>
          <p className="mt-3 flex max-w-sm items-start gap-2 text-sm text-forest-100/80">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-mint-400" aria-hidden />
            <span>
              {t.office}:{" "}
              <a href={FYR_CONTACT.mapsUrl} target="_blank" rel="noopener noreferrer" aria-label={`${t.officeLabel}: ${FYR_CONTACT.address}`}
                className="text-white underline decoration-white/30 underline-offset-4 hover:text-mint-300">
                {FYR_CONTACT.address}
              </a>
            </span>
          </p>
          {/* Shown once the site has its own inbox (NEXT_PUBLIC_CONTACT_EMAIL, e.g. info@tesorero.ai). */}
          {CONTACT_INBOX.own ? (
            <p className="mt-3 text-sm text-forest-100/80">
              {t.contact}: <a href={`mailto:${CONTACT_INBOX.email}`} className="text-white underline underline-offset-4 hover:text-mint-300">{CONTACT_INBOX.email}</a>
            </p>
          ) : null}
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">{t.product}</p>
          <ul className="mt-3 space-y-2 text-forest-100/80">
            <li><Link href="/planes" className="hover:text-white">{t.plans}</Link></li>
            <li><Link href="/blog" className="hover:text-white">{t.blog}</Link></li>
            <li><Link href="/cotizador" className="hover:text-white">{t.quoteFull}</Link></li>
            <li><Link href="/registro" className="hover:text-white">{t.signup}</Link></li>
            <li><Link href="/ingresar" className="hover:text-white">{t.login}</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">{t.trust}</p>
          <ul className="mt-3 space-y-2 text-forest-100/80">
            {t.trustItems.map((i) => <li key={i}>{i}</li>)}
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-4 text-center text-xs text-forest-100/60">{t.bottom}</div>
    </footer>
  );
}
