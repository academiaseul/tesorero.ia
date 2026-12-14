"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@tesorero/ui";

export type Tab = { href: string; label: string; exact?: boolean };

export function TabNav({ tabs }: { tabs: Tab[] }) {
  const path = usePathname();
  return (
    <nav aria-label="Secciones" className="sticky top-0 z-20 border-b border-line bg-white/95 backdrop-blur">
      <ul className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-3 py-2 [scrollbar-width:none]">
        {tabs.map((t) => {
          const active = t.exact ? path === t.href : path === t.href || path.startsWith(`${t.href}/`);
          return (
            <li key={t.href}>
              <Link href={t.href} aria-current={active ? "page" : undefined}
                className={cn("block whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
                  active ? "bg-forest-900 text-white" : "text-ink-muted hover:bg-forest-50 hover:text-forest-900")}>
                {t.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
