import { ImageResponse } from "next/og";
import { LOGO_MARK } from "@tesorero/ui";
import { FYR_MARK } from "@/components/co-brand";

/**
 * Social preview card (Open Graph / X), shared by the site, the blog index and every article.
 * Brand colours, the Tesorero.ai mark and wordmark, and plain text in next/og's bundled font: no
 * external fonts or fetches, so it renders the same in dev, at build time and on Vercel.
 */
export const OG_SIZE = { width: 1200, height: 630 };
export const OG_CONTENT_TYPE = "image/png";

const FOREST = "#102820";
const MINT = LOGO_MARK.mint;

export function ogCard({ eyebrow, title, footer }: { eyebrow: string; title: string; footer: string }) {
  const fontSize = title.length > 80 ? 52 : title.length > 55 ? 60 : 70;
  return new ImageResponse(
    (
      <div style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
        background: FOREST, color: "#ffffff", padding: "60px 72px",
      }}>
        <div style={{ display: "flex", alignItems: "center" }}>
          {/* Same geometry as the LogoMark in @tesorero/ui. */}
          <svg width="64" height="64" viewBox={LOGO_MARK.viewBox}>
            <path d={LOGO_MARK.t} fill={LOGO_MARK.mint} />
            <path d={LOGO_MARK.panel} fill={LOGO_MARK.emerald} />
          </svg>
          <div style={{ display: "flex", marginLeft: 16, fontSize: 44, fontWeight: 700 }}>
            <span>tesorero</span>
            {/* Separate text runs lose the "o." kerning: pull ".ai" back so it reads as one word. */}
            <span style={{ color: MINT, marginLeft: -6 }}>.ai</span>
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", color: MINT, fontSize: 26, letterSpacing: 4, textTransform: "uppercase" }}>{eyebrow}</div>
          <div style={{ display: "flex", marginTop: 20, fontSize, lineHeight: 1.12, letterSpacing: -1.5, maxWidth: 1040 }}>{title}</div>
        </div>
        <div style={{
          display: "flex", alignItems: "center", justifyContent: "space-between",
          borderTop: "2px solid rgba(255,255,255,0.16)", paddingTop: 26, fontSize: 26, color: "rgba(255,255,255,0.78)",
        }}>
          <span>{footer}</span>
          <div style={{ display: "flex", alignItems: "center" }}>
            {/* FyR mark, navy parts in white for the dark background (as in CoBrand). */}
            <svg width="44" height="46" viewBox={FYR_MARK.viewBox}>
              <path d={FYR_MARK.frame} fill="#ffffff" />
              <path d={FYR_MARK.r} fill={FYR_MARK.teal} />
            </svg>
            <div style={{ display: "flex", flexDirection: "column", marginLeft: 12, fontSize: 22, lineHeight: 1.1, color: "#ffffff" }}>
              <span>Consultores</span>
              <span>&amp; Auditores</span>
            </div>
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  );
}
