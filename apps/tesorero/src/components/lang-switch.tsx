"use client";

import { Globe } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { LOCALES, LOCALE_LABEL, LOCALE_PARAM, type Locale } from "@/lib/i18n";

/**
 * ES | EN switch. Plain links to `?lang=xx`: the proxy stores the choice in a cookie and
 * redirects back to the clean URL, so it works without JavaScript and links can be shared.
 * The href keeps the rest of the query (e.g. a quote in /cotizador), also for "open in new tab".
 */
export function LangSwitch({ locale, dark = false }: { locale: Locale; dark?: boolean }) {
  const pathname = usePathname() || "/";
  const search = useSearchParams();
  const hrefFor = (l: Locale) => {
    const params = new URLSearchParams(search?.toString());
    params.set(LOCALE_PARAM, l);
    return `${pathname}?${params}`;
  };
  return (
    <div
      role="group"
      aria-label={locale === "en" ? "Language" : "Idioma"}
      className={`flex items-center gap-0.5 rounded-full border p-0.5 font-mono sm:pl-1.5 text-[11px] uppercase tracking-[0.12em] ${
        dark ? "border-white/25 bg-white/[0.04]" : "border-line bg-white"}`}
    >
      <Globe aria-hidden className={`hidden h-3.5 w-3.5 shrink-0 sm:block ${dark ? "text-mint-400" : "text-mint-700"}`} />
      {LOCALES.map((l) => {
        const active = l === locale;
        return (
          <a
            key={l}
            href={hrefFor(l)}
            onClick={(e) => {
              // Keep the in-page position too; without JS the plain link still works.
              if (window.location.hash) e.currentTarget.href = `${hrefFor(l)}${window.location.hash}`;
            }}
            hrefLang={l === "es" ? "es-CL" : "en"}
            lang={l === "es" ? "es-CL" : "en"}
            aria-current={active ? "true" : undefined}
            aria-label={LOCALE_LABEL[l]}
            className={`rounded-full px-1.5 py-1 transition sm:px-2 ${
              active
                ? dark ? "bg-white text-forest-950" : "bg-forest-900 text-white"
                : dark ? "text-white/75 hover:text-white" : "text-ink-muted hover:text-forest-900"}`}
          >
            {l}
          </a>
        );
      })}
    </div>
  );
}
