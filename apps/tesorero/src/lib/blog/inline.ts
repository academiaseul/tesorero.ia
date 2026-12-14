/**
 * Inline marks for blog text (see lib/blog/types.ts): `[label](href)` links and `**bold**`, nothing
 * else. This is a pure parser that returns a token tree for React to render: it never builds HTML,
 * so "<script>" in a post is shown as text, and a link only becomes a link when its target is safe:
 *
 * - internal: a site path ("/cotizador", "/blog/que-es-el-f29#plazos") or an in-page anchor ("#plazos")
 * - external: an absolute https:// URL
 *
 * Anything else (javascript:, data:, http:, "//host", malformed or unbalanced marks) stays as the
 * literal text the author wrote, so the mistake is visible in review instead of silently hidden.
 * Nesting is limited to one level each way: a bold may contain links and a link label may contain
 * bold, but never bold in bold or a link in a link.
 */
export type InlineToken =
  | { type: "text"; text: string }
  | { type: "bold"; children: InlineToken[] }
  | { type: "link"; href: string; external: boolean; children: InlineToken[] };

export type InlineLink = Extract<InlineToken, { type: "link" }>;

type Context = { inBold: boolean; inLink: boolean };

/** "#plazos" — an anchor to a heading id on the same page. */
const ANCHOR = /^#[A-Za-z0-9][A-Za-z0-9_-]*$/;
/**
 * "/", "/planes", "/blog/slug#id", "/cotizador?rem=12". A second "/" or a "\" right after the first
 * would make it protocol-relative ("//evil.example"), so those are rejected.
 */
const INTERNAL_PATH = /^\/(?![/\\])[A-Za-z0-9._~/?=&%-]*(?:#[A-Za-z0-9][A-Za-z0-9_-]*)?$/;

/** Returns the href and whether it leaves the site, or null when the target is not allowed. */
export function safeHref(raw: string): { href: string; external: boolean } | null {
  if (ANCHOR.test(raw) || INTERNAL_PATH.test(raw)) return { href: raw, external: false };
  if (!raw.startsWith("https://")) return null;
  try {
    const url = new URL(raw);
    if (url.protocol !== "https:" || !url.hostname || url.username || url.password) return null;
    return { href: raw, external: true };
  } catch {
    return null;
  }
}

export function parseInline(input: string): InlineToken[] {
  return parse(input, { inBold: false, inLink: false });
}

function parse(s: string, ctx: Context): InlineToken[] {
  const out: InlineToken[] = [];
  let text = "";
  const flush = () => {
    if (text) out.push({ type: "text", text });
    text = "";
  };
  let i = 0;
  while (i < s.length) {
    if (!ctx.inBold && s.startsWith("**", i)) {
      const end = findBoldEnd(s, i + 2);
      if (end !== -1) {
        flush();
        out.push({ type: "bold", children: parse(s.slice(i + 2, end), { ...ctx, inBold: true }) });
        i = end + 2;
        continue;
      }
    }
    if (!ctx.inLink && s[i] === "[") {
      const link = matchLink(s, i);
      if (link) {
        flush();
        out.push({ type: "link", href: link.href, external: link.external, children: parse(link.label, { ...ctx, inLink: true }) });
        i = link.end;
        continue;
      }
    }
    text += s[i];
    i += 1;
  }
  flush();
  return out;
}

const isSpace = (c: string | undefined) => c === undefined || /\s/.test(c);

/**
 * Index of the "**" that closes a bold opened just before `from`, or -1. The content must not be
 * empty nor start or end with a space ("a ** b" is not bold), and links are skipped whole, so a
 * "**" inside a link label never closes the bold around it.
 */
function findBoldEnd(s: string, from: number): number {
  if (isSpace(s[from]) || s.startsWith("**", from)) return -1;
  let k = from;
  while (k < s.length) {
    if (s[k] === "[") {
      const link = matchLink(s, k);
      if (link) {
        k = link.end;
        continue;
      }
    }
    if (s.startsWith("**", k) && !isSpace(s[k - 1])) return k;
    k += 1;
  }
  return -1;
}

/** `[label](href)` starting at `start`, with a safe href; otherwise null (kept as text). */
function matchLink(s: string, start: number): { label: string; href: string; external: boolean; end: number } | null {
  let j = start + 1;
  while (j < s.length && s[j] !== "]") {
    if (s[j] === "[") return null;
    j += 1;
  }
  if (j >= s.length || s[j + 1] !== "(") return null;
  const label = s.slice(start + 1, j);
  if (!label.trim()) return null;
  // The target ends at the ")" that balances the "(": URLs may contain parentheses, never spaces.
  let k = j + 2;
  let depth = 0;
  while (k < s.length) {
    const c = s[k];
    if (/\s/.test(c)) return null;
    if (c === "(") depth += 1;
    else if (c === ")") {
      if (depth === 0) break;
      depth -= 1;
    }
    k += 1;
  }
  if (k >= s.length) return null;
  const target = safeHref(s.slice(j + 2, k));
  return target ? { label, ...target, end: k + 1 } : null;
}

/** Every link in a token tree, in reading order. */
export function collectLinks(tokens: readonly InlineToken[]): InlineLink[] {
  return tokens.flatMap((t) => (t.type === "text" ? [] : t.type === "link" ? [t, ...collectLinks(t.children)] : collectLinks(t.children)));
}

/** Every text token in a token tree, in reading order (link labels included). */
export function collectText(tokens: readonly InlineToken[]): string[] {
  return tokens.flatMap((t) => (t.type === "text" ? [t.text] : collectText(t.children)));
}

/** Plain text without marks (link labels kept, URLs dropped): for structured data and summaries. */
export function inlinePlainText(input: string): string {
  return collectText(parseInline(input)).join("");
}
