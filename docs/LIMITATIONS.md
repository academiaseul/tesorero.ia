# Known limitations — Sprint 0 (MVP 0.1)

This is a **demonstration prototype with synthetic data**. Do not use it with real clients, real RUTs, real documents or real credentials.

## Tax and accounting
- **Tax parameters are not validated by FyR.** `CL-2026.1` uses IVA 19 % and a 15,25 % retención on boletas de honorarios (Ley 21.133 schedule for 2026). PPM rates are set per company. Every parameter has `validated_by = None`, so the UI labels every F29 as a draft pending validation.
- **Simplified F29.** Only the general Pro Pyme case is covered: sales and purchase invoices, boletas, credit notes, exempt sales, PPM and retención de honorarios. Not modeled: IVA retenido by third parties, special credits (e.g. constructoras), IVA anticipado, exporters, impuestos adicionales, the 2.º categoría trabajadores line, and fines or interest for late filing.
- **The remanente de crédito fiscal is carried in CLP without the UTM reajuste.**
- **F29 codes are reference values.** They must be confirmed against the current SII form.
- **Rounding** is half-up per line in integer CLP. The SII rule per line still has to be confirmed by FyR.
- **"Resultado simple"** is income minus expenses, net of IVA. It is not a P&L under Chilean GAAP or IFRS, and there is no chart of accounts or double-entry ledger yet.
- **No F22, remuneraciones, or Previred.**

## AI assistant
- **There is no real LLM.** `ScriptedLLM` is a deterministic keyword router with templates, behind the same `LLM` port a real model will implement. Questions outside its intents are handed off to the accountant.
- The numeric guard checks that every number in a reply was returned by a tool in that turn. It does not check semantics, for example a correct number with the wrong label.
- Handoffs are only written to the audit log. There is no messaging inbox yet, so "Mi contador" shows a placeholder.

## Integrations
- **Emisso is mocked.** `MockEmissoAdapter` generates deterministic synthetic documents from public SII concepts (RCV, DTE types). No Emisso API was called or modeled, and no Emisso assets were used.
- There are no SII, bank, Previred or ERP connections. All ports are read-only by design, and there is no code path that declares, signs, issues or pays.

## Security and platform
- **Demo authentication only.** Login is a persona picker with no password, available only when `DEMO_MODE=true`. Production auth (email with MFA, or an IdP) is not built.
- JWTs are HS256 with an 8-hour TTL and no revocation list. The dev secret must be replaced outside local use.
- The DB password for the runtime role `tesorero_app` comes from `APP_DB_PASSWORD` at migration time. The default dev password is in the repo and is for local use only.
- Documents are stored on local disk (`.storage/`). There is no S3/MinIO adapter yet and no antivirus scanning. Uploads are checked by magic bytes and capped at 10 MB.
- Platform admins can see tenant and user metadata and the audit log, but by design (enforced by RLS) **cannot** read client books.
- There is no rate limiting, no CSRF tokens beyond SameSite=Lax cookies and Next.js server-action origin checks, and no CSP header yet.
- There are no Ley 21.719 data-subject flows (export/delete per tenant). These are planned, not built.

## Engineering
- **Docker is not installed on the development machine.** `infra/docker-compose.yml` and `services/api/Dockerfile` are written but **were not run**. Local development and tests use an embedded PostgreSQL 16 (`pgserver`) instead.
- The **GitHub CLI is not installed.** Work is pushed to the `chore/vercel-deploy` branch. No PR is open and nothing is merged to `main`.
- The **CI workflow was not executed.** It runs lint, typecheck, tests and build on GitHub Actions and has not run yet.
- **Lighthouse accessibility was not measured.** Pages use semantic landmarks, labels, focus styles, `aria-live` regions, a skip link and reduced-motion support, but no automated a11y audit ran. The layout was checked by hand at 320 px, 375 px, 1024 px and desktop widths.
- The demo calendar is pinned to `DEMO_TODAY=2026-12-11`, so the synthetic story stays stable. Audit timestamps use the real clock.
- The FyR website is only a structural placeholder. Its content and brand usage need FyR approval (Sprint 1).
- Plan prices other than Esencial (1,50 UF, FyR's "Plan Contabilidad Simplificada") are placeholders, and their IVA treatment is not defined yet.
- **Blog articles are not reviewed by FyR yet.** The four posts were fact-checked against SII and BCN sources on 11-12-2026, but every page carries an "en revisión por FyR" notice until a FyR accountant signs off (`review.status` in each post, see [BLOG.md](BLOG.md)). Rules change by year (the honorarios withholding goes from 15,25 % in 2026 to 16 % in 2027), so posts need a yearly review.
- **Search indexing is off.** `robots.txt` disallows everything and pages send `noindex` until `NEXT_PUBLIC_SITE_INDEXABLE=true` and the real domain is set in `NEXT_PUBLIC_SITE_URL`. Spanish and English share one URL (the language is a cookie), so search engines only see Spanish and there are no `hreflang` alternates.
- **Logos.** The Tesorero.ai mark is the preliminary geometric concept. The FyR logo was redrawn as a vector from a small image; replace it with FyR's official file when they send it (`apps/tesorero/src/components/co-brand.tsx`).
- **Company contact data** (address, comuna, ciudad, mobile) is collected at sign-up and shown to the FyR accountant. Only Chilean mobiles are accepted (no landlines). Companies created before migration `0003` have none, and there is no screen to edit it yet.
- **The cotizador (`/cotizador`) uses FyR's real prices and real contact channels.** Its add-on services (remuneraciones, Previred, DT, F22, finiquitos, trámites SII…) are FyR services sold outside the platform: they are priced in the cotizador but not modeled by the accounting engine, and choosing them does not change the account created in `/registro`.
- **The site has no inbox of its own yet.** Quote e-mails go to FyR until `NEXT_PUBLIC_CONTACT_EMAIL` is set (planned: info@tesorero.ai, after the domain is bought). Sending is always done from the visitor's own mail app; Tesorero.ai sends and stores nothing.
- **English is available for the public site only** (`?lang=en` or the ES | EN switch; stored in the `tz_locale` cookie, which expires after an hour without activity, so a new visit opens in Spanish). The portals (`/app`, `/contador`, `/admin`), API error messages and AI-assistant replies are Spanish-only for now.
