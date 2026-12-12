import { describe, expect, it } from "vitest";
import { collectLinks, inlinePlainText, parseInline, safeHref } from "../inline";

const text = (t: string) => ({ type: "text", text: t });

describe("parseInline: plain text", () => {
  it("returns a single text token for text without marks", () => {
    expect(parseInline("El F29 se declara cada mes.")).toEqual([text("El F29 se declara cada mes.")]);
  });
  it("returns nothing for an empty string", () => {
    expect(parseInline("")).toEqual([]);
  });
  it("keeps HTML as text: nothing is ever interpreted as markup", () => {
    expect(parseInline("<script>alert(1)</script>")).toEqual([text("<script>alert(1)</script>")]);
    expect(parseInline('<img src=x onerror="alert(1)">')).toEqual([text('<img src=x onerror="alert(1)">')]);
  });
  it("keeps HTML inside marks as text too", () => {
    expect(parseInline("**<b>hola</b>**")).toEqual([{ type: "bold", children: [text("<b>hola</b>")] }]);
    expect(parseInline("[<i>SII</i>](/blog)")).toEqual([{ type: "link", href: "/blog", external: false, children: [text("<i>SII</i>")] }]);
  });
});

describe("parseInline: bold", () => {
  it("parses bold between text", () => {
    expect(parseInline("Paga **antes del día 20** de cada mes")).toEqual([
      text("Paga "), { type: "bold", children: [text("antes del día 20")] }, text(" de cada mes"),
    ]);
  });
  it("parses several bolds", () => {
    expect(parseInline("**IVA débito** y **IVA crédito**")).toEqual([
      { type: "bold", children: [text("IVA débito")] }, text(" y "), { type: "bold", children: [text("IVA crédito")] },
    ]);
  });
  it("leaves an unclosed bold as literal text", () => {
    expect(parseInline("**sin cerrar")).toEqual([text("**sin cerrar")]);
    expect(parseInline("uno **dos** tres **cuatro")).toEqual([
      text("uno "), { type: "bold", children: [text("dos")] }, text(" tres **cuatro"),
    ]);
  });
  it("does not make empty or space-padded bolds", () => {
    expect(parseInline("****")).toEqual([text("****")]);
    expect(parseInline("2 ** 3 ** 4")).toEqual([text("2 ** 3 ** 4")]);
  });
});

describe("parseInline: links", () => {
  it("parses an internal link with next to text", () => {
    expect(parseInline("Usa el [cotizador](/cotizador) de FyR.")).toEqual([
      text("Usa el "), { type: "link", href: "/cotizador", external: false, children: [text("cotizador")] }, text(" de FyR."),
    ]);
  });
  it("parses internal links with query and hash, and in-page anchors", () => {
    const links = collectLinks(parseInline("[a](/cotizador?rem=12&prev=1) [b](/blog/que-es-el-f29#plazos) [c](#plazos) [d](/)"));
    expect(links.map((l) => [l.href, l.external])).toEqual([
      ["/cotizador?rem=12&prev=1", false], ["/blog/que-es-el-f29#plazos", false], ["#plazos", false], ["/", false],
    ]);
  });
  it("parses an external https link", () => {
    expect(parseInline("Fuente: [SII](https://www.sii.cl/ayudas/)")).toEqual([
      text("Fuente: "), { type: "link", href: "https://www.sii.cl/ayudas/", external: true, children: [text("SII")] },
    ]);
  });
  it("keeps balanced parentheses inside a URL", () => {
    const [link] = collectLinks(parseInline("[ley](https://example.org/a_(b)) fin"));
    expect(link.href).toBe("https://example.org/a_(b)");
  });
  it("does not link unsafe or malformed targets", () => {
    for (const s of [
      "[clic](javascript:alert(1))",
      "[clic](JavaScript:alert(1))",
      "[clic](data:text/html,<script>alert(1)</script>)",
      "[clic](vbscript:msgbox)",
      "[clic](http://www.sii.cl)",
      "[clic](//evil.example/x)",
      "[clic](/\\evil.example)",
      "[clic](https://)",
      "[clic](https://user:pass@evil.example)",
      "[clic](mailto:alguien@example.com)",
      "[clic](cotizador)",
      "[clic](/con espacio)",
      "[clic](#)",
      "[](/planes)",
      "[   ](/planes)",
    ]) {
      expect(parseInline(s), s).toEqual([text(s)]);
    }
  });
  it("leaves unbalanced link syntax as literal text", () => {
    for (const s of ["[SII](https://www.sii.cl", "[SII]https://www.sii.cl", "[SII (https://www.sii.cl)", "[a [b](/planes)"]) {
      expect(collectLinks(parseInline(s)).filter((l) => l.href === "https://www.sii.cl")).toEqual([]);
    }
    expect(parseInline("[SII](https://www.sii.cl")).toEqual([text("[SII](https://www.sii.cl")]);
    // The inner, well-formed link still works.
    expect(parseInline("[a [b](/planes)")).toEqual([
      text("[a "), { type: "link", href: "/planes", external: false, children: [text("b")] },
    ]);
  });
});

describe("parseInline: nesting", () => {
  it("allows a link inside bold", () => {
    expect(parseInline("**Lee el [F29](/blog/que-es-el-f29)**")).toEqual([
      { type: "bold", children: [text("Lee el "), { type: "link", href: "/blog/que-es-el-f29", external: false, children: [text("F29")] }] },
    ]);
  });
  it("allows bold inside a link label", () => {
    expect(parseInline("[**planes**](/planes)")).toEqual([
      { type: "link", href: "/planes", external: false, children: [{ type: "bold", children: [text("planes")] }] },
    ]);
  });
  it("does not let a ** inside a link label close the bold around it", () => {
    expect(parseInline("**ver [a**b](/planes) ya**")).toEqual([
      { type: "bold", children: [text("ver "), { type: "link", href: "/planes", external: false, children: [text("a**b")] }, text(" ya")] },
    ]);
  });
  it("never nests a link in a link", () => {
    const tokens = parseInline("[uno [dos](/planes)](/blog)");
    expect(collectLinks(tokens).every((l) => l.children.every((c) => c.type !== "link"))).toBe(true);
  });
  it("handles crossed marks without throwing and without losing text", () => {
    // The link wins; the bold that would cross it stays literal.
    const s = "**a [b** c](/planes) d";
    expect(parseInline(s)).toEqual([
      text("**a "), { type: "link", href: "/planes", external: false, children: [text("b** c")] }, text(" d"),
    ]);
    expect(inlinePlainText(s)).toBe("**a b** c d");
  });
});

describe("safeHref and inlinePlainText", () => {
  it("classifies targets", () => {
    expect(safeHref("/planes")).toEqual({ href: "/planes", external: false });
    expect(safeHref("#faq")).toEqual({ href: "#faq", external: false });
    expect(safeHref("https://www.bcn.cl/leychile/navegar?idNorma=6369")).toEqual({ href: "https://www.bcn.cl/leychile/navegar?idNorma=6369", external: true });
    expect(safeHref("javascript:alert(1)")).toBeNull();
    expect(safeHref("//evil.example")).toBeNull();
  });
  it("drops marks and URLs but keeps the words", () => {
    expect(inlinePlainText("Paga **antes del 20** en el [SII](https://www.sii.cl/).")).toBe("Paga antes del 20 en el SII.");
  });
});
