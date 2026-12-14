import Link from "next/link";
import { LogOut } from "lucide-react";
import { DemoBanner, Logo } from "@tesorero/ui";
import { logout } from "@/app/actions";
import { FyrLogo } from "./co-brand";
import { TabNav, type Tab } from "./tab-nav";

export function PortalShell({ home, tabs, title, subtitle, children, extra }: {
  home: string; tabs: Tab[]; title: string; subtitle: string; children: React.ReactNode; extra?: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen flex-col">
      <DemoBanner />
      <header className="bg-forest-900 text-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5">
          <Link href={home} aria-label="Inicio del portal"><Logo inverted /></Link>
          <div className="flex items-center gap-3">
            {extra}
            <div className="hidden text-right sm:block">
              <p className="max-w-56 truncate text-sm font-semibold">{title}</p>
              <p className="text-xs text-forest-100/70">{subtitle}</p>
            </div>
            <form action={logout}>
              <button type="submit" className="grid h-9 w-9 place-items-center rounded-lg text-forest-100 hover:bg-white/10 hover:text-white" aria-label="Cerrar sesión" title="Cerrar sesión">
                <LogOut className="h-4 w-4" aria-hidden />
              </button>
            </form>
          </div>
        </div>
      </header>
      <TabNav tabs={tabs} />
      <main id="contenido" className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">{children}</main>
      <footer className="border-t border-line bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-4 text-xs text-ink-subtle">
          <span className="inline-flex items-center gap-2">Con el respaldo profesional de <FyrLogo className="text-sm" /></span>
          <span>Prototipo · Datos ficticios</span>
        </div>
      </footer>
    </div>
  );
}
