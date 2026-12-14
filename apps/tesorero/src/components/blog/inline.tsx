import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { parseInline, type InlineToken } from "@/lib/blog/inline";
import type { Locale } from "@/lib/i18n";
import { BLOG_UI } from "./messages";

export const LINK_CLASS =
  "font-medium text-forest-700 underline decoration-mint-500 decoration-2 underline-offset-[3px] hover:text-forest-900 hover:decoration-forest-700";

/** A link to another site: new tab, no opener or referrer, and says so to screen readers. */
export function ExternalAnchor({ href, locale, className = LINK_CLASS, children }: {
  href: string; locale: Locale; className?: string; children: ReactNode;
}) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
      <ExternalLink aria-hidden className="ml-0.5 inline-block h-[0.8em] w-[0.8em] align-[-0.05em]" />
      <span className="sr-only"> {BLOG_UI[locale].newTab}</span>
    </a>
  );
}

function render(tokens: readonly InlineToken[], locale: Locale): ReactNode[] {
  return tokens.map((t, i) => {
    switch (t.type) {
      case "text":
        return <Fragment key={i}>{t.text}</Fragment>;
      case "bold":
        return <strong key={i} className="font-semibold text-forest-900">{render(t.children, locale)}</strong>;
      case "link": {
        const label = render(t.children, locale);
        if (t.external) return <ExternalAnchor key={i} href={t.href} locale={locale}>{label}</ExternalAnchor>;
        if (t.href.startsWith("#")) return <a key={i} href={t.href} className={LINK_CLASS}>{label}</a>;
        return <Link key={i} href={t.href} className={LINK_CLASS}>{label}</Link>;
      }
    }
  });
}

/** Blog inline text (`**bold**`, `[label](href)`), rendered as React elements: never raw HTML. */
export function Inline({ text, locale }: { text: string; locale: Locale }) {
  return <>{render(parseInline(text), locale)}</>;
}
