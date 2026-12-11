import Link from "next/link";
import { Logo, buttonClass } from "@tesorero/ui";

export function MarketingHeader({ dark = false, overlay = false }: { dark?: boolean; overlay?: boolean }) {
  return (
    <header className={overlay ? "absolute inset-x-0 top-0 z-20" : dark ? "bg-forest-900" : "border-b border-line bg-white"}>
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" aria-label="Tesorero.ai, inicio"><Logo inverted={dark} /></Link>
        <nav className="flex items-center gap-1 text-sm sm:gap-2" aria-label="Principal">
          <Link href="/#seguridad" className={dark ? "hidden rounded-lg px-3 py-2 text-forest-100 hover:text-white sm:inline" : "hidden rounded-lg px-3 py-2 text-ink-muted hover:text-forest-900 sm:inline"}>Seguridad</Link>
          <Link href="/planes" className={dark ? "rounded-lg px-3 py-2 text-forest-100 hover:text-white" : "rounded-lg px-3 py-2 text-ink-muted hover:text-forest-900"}>Planes</Link>
          <Link href="/ingresar" className={dark ? "rounded-lg px-3 py-2 text-forest-100 hover:text-white" : "rounded-lg px-3 py-2 text-ink-muted hover:text-forest-900"}>Ingresar</Link>
          <Link href="/registro" className={buttonClass("primary", "sm", "ml-1 hidden sm:inline-flex")}>Comenzar</Link>
        </nav>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="bg-forest-950 text-forest-100">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo inverted />
          <p className="mt-4 max-w-sm text-sm text-forest-100/80">
            Contabilidad simplificada para pymes e independientes en Chile, con el respaldo profesional de FyR Consultores y Auditores.
          </p>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Producto</p>
          <ul className="mt-3 space-y-2 text-forest-100/80">
            <li><Link href="/planes" className="hover:text-white">Planes</Link></li>
            <li><Link href="/registro" className="hover:text-white">Crear cuenta</Link></li>
            <li><Link href="/ingresar" className="hover:text-white">Ingresar</Link></li>
          </ul>
        </div>
        <div className="text-sm">
          <p className="font-semibold text-white">Confianza</p>
          <ul className="mt-3 space-y-2 text-forest-100/80">
            <li>Nada se declara sin tu contador</li>
            <li>Datos aislados por empresa</li>
            <li>Diseñado conforme a la Ley 21.719</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-4 text-center text-xs text-forest-100/60">
        Prototipo con datos ficticios · © 2026 Tesorero.ai
      </div>
    </footer>
  );
}
