# Sprint 0 — Foundations + navigable demo (proposal)

Status: **PROPOSED — awaiting approval.** Goal: a polished, navigable demo of Tesorero.ai Contabilidad Simplificada. It covers the customer dashboard and the FyR accountant workflow and runs on synthetic data, with a real (local) backend, tenant isolation and a deterministic F29 draft.

## Scope

### In
| # | Issue | Outcome |
|---|---|---|
| 1 | `chore: monorepo scaffold` | pnpm + Turborepo, `apps/tesorero`, `apps/fyr`, `packages/ui`, `services/api` (uv), Docker Compose (Postgres, MinIO), CI workflow |
| 2 | `feat(ui): design system` | Tokens (#102820, #58E4AA, #F4F7F5), Geist, original T logo (SVG), shadcn base components, money/date formatters (es-CL) |
| 3 | `feat(web): landing + planes` | Hero, value props (Impuestos / Asistente IA / Tu contador), "Desde 1,5 UF al mes", plan cards, FyR backing, responsive and accessible |
| 4 | `feat(web): registro + onboarding (mock)` | Plan selection → empresa form (synthetic RUT validation) → confirmation. No credentials requested |
| 5 | `feat(api): identity, tenants, RBAC, RLS` | Users, roles, firms, assignments, tenant context, RLS policies, audit log, isolation tests |
| 6 | `feat(api): ledger + documents` | Movements CRUD, categories, document metadata + upload to MinIO, per-tenant |
| 7 | `feat(api): F29 engine + workflow` | Versioned rules, `compute()`, state machine, approval audit, golden tests |
| 8 | `feat(api): mock Emisso adapter + seed` | Provider port, mock adapter, synthetic seed: 1 firm, 3 accountants, 8 companies, 12 months of movements |
| 9 | `feat(web): portal cliente` | Resumen (KPIs, 6-month chart, cierre mensual CTA), Movimientos, Documentos, Impuestos (F29 draft explained in plain Spanish), Mi contador |
| 10 | `feat(ai): asistente (mock LLM)` | Chat UI, tool-calling over the engine, numeric output guard, handoff to accountant |
| 11 | `feat(web): portal contador` | Cartera with traffic-light status, review queue, F29 review (lines → source movements), approve / return with comment |
| 12 | `feat(web): admin` | Tenants, users and roles, audit log viewer, integration status (mock) |
| 13 | `docs: limitations + demo script` | `docs/LIMITATIONS.md`, a 5-minute demo walkthrough, screenshots |

### Out (Sprint 1+)
- **Renewed FyR website.** Sprint 0 ships only the scaffold and a placeholder home, because the content and claims need FyR's approval.
- Real auth (MFA/IdP), billing/payments, real LLM provider, real Emisso/SII/bank/Previred adapters, remuneraciones, F22, notifications (email/WhatsApp), production hosting.

## Acceptance criteria

1. `docker compose up` plus the documented commands brings up the DB and API, and `pnpm dev` brings up both web apps from a clean clone.
2. A visitor can go from the landing page to planes, registro, onboarding and the client dashboard without dead links.
3. A demo client sees only their own data. **An automated test proves that tenant A cannot read or write tenant B's data on any endpoint** (API layer and RLS layer).
4. The F29 draft for a seeded period matches a hand-calculated golden file. Every line links to its source movements.
5. A client cannot approve an F29. An accountant not assigned to the tenant cannot see it. An assigned accountant can approve or return it, and each action is written to the audit log.
6. The app has no code path that submits anything to SII or any external system.
7. The assistant never shows a number that does not come from an engine tool in the same turn. Off-topic or substantive tax questions are handed off to the accountant.
8. No field anywhere asks for SII, bank or Clave Única credentials. The demo banner "Datos ficticios" is always visible.
9. All UI text is in Spanish (Chile). Lighthouse accessibility is ≥ 90 on the landing and dashboard pages. Layouts work at 375 px, 768 px and 1280 px.
10. CI is green: lint, typecheck, web tests and API tests including isolation and tax golden tests.
11. Every issue is delivered on its own feature branch with a PR. Nothing is merged to `main` without human approval, and nothing is deployed.

## Risks and mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Tax rules wrong or out of date (IVA, PPM, retención honorarios rate for 2026) | High: wrong figures shown to clients | Rules are versioned and isolated. Each parameter is marked `validated_by: null` until FyR signs off, and the UI shows "Borrador — pendiente de validación del contador" |
| Emisso API access and contract unknown | Medium: integration rework | Provider-neutral port, mock adapter only, no assumptions about private endpoints |
| Tenant data leakage | Critical | RLS in the DB plus app checks plus an automated isolation suite in CI |
| AI hallucinating figures or giving tax advice | High | Engine-only numbers, output guard, scoped prompts, handoff |
| Ley 21.719 compliance (in force Dec 2026) | High for production | Privacy-by-design baseline now and a legal review before any real data |
| Docker is **not installed** on this machine | Blocks local DB | Install Docker Desktop, or fall back to a local PostgreSQL 16 install. Decision needed |
| `gh` CLI not installed | Cannot create issues/PRs from here | Install GitHub CLI and authenticate, or create the issues and PRs manually from pushed branches |
| Scope (13 issues) is large for one sprint | Schedule | Issues are ordered so the demo (1–3, 5, 7–9, 11) is usable even if 10, 12 and 13 slip |
| IP and brand: FyR brand on a co-owned product, benchmarking competitors | Legal | Original logo and illustrations only, no copied assets, FyR approves its brand usage |

## Known limitations (to be expanded in LIMITATIONS.md)
- All data is synthetic. Figures are illustrative and not tax advice.
- The F29 covers a simplified régimen (Pro Pyme general case). Special cases (exportadores, IVA anticipado, crédito especial empresas constructoras, etc.) are not modeled.
- There is no real authentication security in demo mode.
