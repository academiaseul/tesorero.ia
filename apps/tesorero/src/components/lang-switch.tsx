"use client";

import { usePathname } from "next/navigation";
import { LOCALES, LOCALE_LABEL, LOCALE_PARAM, type Locale } from "@/lib/i18n";

/**
 * ES | EN switch. Plain links to `?lang=xx`: the proxy stores the choice in a cookie and
 * redirects back to the clean URL, so it works without JavaScript and links can be shared.
 */
export function LangSwitch({ locale, dark = false }: { locale: Locale; dark?: boolean }) {
  const pathname = usePathname() || "/";
  return (
    <div
      role="group"
      aria-label={locale === "en" ? "Language" : "Idioma"}
      className={`flex items-center rounded-full border p-0.5 font-mono text-[11px] uppercase tracking-[0.12em] ${
        dark ? "border-white/20" : "border-line"}`}
    >
      {LOCALES.map((l) => {
        const active = l === locale;
        return (
          <a
            key={l}
            href={`${pathname}?${LOCALE_PARAM}=${l}`}
            onClick={(e) => {
              // Keep the rest of the query (e.g. a quote in /cotizador); without JS the plain link still works.
              const params = new URLSearchParams(window.location.search);
              params.set(LOCALE_PARAM, l);
              e.currentTarget.href = `${pathname}?${params}${window.location.hash}`;
            }}
            hrefLang={l === "es" ? "es-CL" : "en"}
            lang={l === "es" ? "es-CL" : "en"}
            aria-current={active ? "true" : undefined}
            aria-label={LOCALE_LABEL[l]}
            className={`rounded-full px-1.5 py-1 transition sm:px-2 ${
              active
                ? dark ? "bg-white text-forest-950" : "bg-forest-900 text-white"
                : dark ? "text-white/70 hover:text-white" : "text-ink-muted hover:text-forest-900"}`}
          >
            {l}
          </a>
        );
      })}
    </div>
  );
}
