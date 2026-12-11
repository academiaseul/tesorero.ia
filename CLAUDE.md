# CLAUDE.md — Tesorero.ai

Guidance for Claude (and any engineer) working in this repository. Read this first, then `docs/ARCHITECTURE.md` and the current sprint file in `docs/`.

## What this is

**Tesorero.ai — Contabilidad Simplificada.** An AI-native Chilean accounting platform for pymes and independientes, with professional accounting supervision by **FyR Consultores y Auditores** (Figueroa & Riquelme). Ownership: 50% FyR, 50% Jay and Diego.

Products in this monorepo:

| Surface | Audience | Path |
|---|---|---|
| Tesorero.ai website (landing, planes, registro) | Prospects | `apps/tesorero` → `(marketing)` |
| Portal cliente | Client companies | `apps/tesorero` → `/app` |
| Portal contador | FyR accountants | `apps/tesorero` → `/contador` |
| Portal administración | Platform admins | `apps/tesorero` → `/admin` |
| FyR website (renewed) | FyR prospects | `apps/fyr` |
| Accounting backend | All of the above | `services/api` (FastAPI) |

## Non-negotiable rules

1. **Synthetic data only.** No real RUTs, names, invoices, bank data or SII data in code, fixtures, seeds, screenshots or tests. Use generated RUTs with valid check digits from the `76.xxx.xxx` / `77.xxx.xxx` synthetic range and the `Demo` / `Ficticia` naming convention.
2. **Never ask for real credentials.** The demo environment must never request SII clave tributaria, Clave Única, bank credentials or certificates. Any field that would hold one is disabled in demo mode and says so.
3. **No automatic tax submission.** The system prepares *draft* F29s. A FyR accountant must approve every tax figure. Filing with SII is a human action outside the system; the platform only records that it happened.
4. **AI never invents numbers.** Every figure shown to a client comes from the deterministic accounting/tax engine. The AI assistant may only quote figures returned by engine tools, and must cite them. If text and engine disagree, the output is blocked.
5. **Tenant isolation is enforced in the database**, not only in application code (PostgreSQL Row-Level Security + `tenant_id` on every tenant-owned table). Every new table needs an RLS policy and an isolation test.
6. **Every approval is audited**: who, what, when, from which version of the data and rules.
7. **Mock integrations until access is verified.** Emisso, SII, bancos, Previred and ERPs are behind provider-neutral interfaces; only mock adapters exist until a real API contract is signed off.
8. **Benchmark, don't copy.** Stripe, Ramp, Linear and Emisso.ai are references for *functionality and quality*. Never copy their source code, copy text, illustrations, icons, logos or other proprietary assets.
9. **No deploy, merge to `main`, or production change without explicit human approval.**

## Stack

- Frontend: Next.js (App Router) + TypeScript (strict), Tailwind CSS, shadcn/ui, lucide icons, Recharts. Geist font.
- Backend: Python 3.12+, FastAPI, SQLAlchemy 2.x, Alembic, Pydantic v2, pytest.
- DB: PostgreSQL 16 with RLS. Documents in S3-compatible storage (MinIO locally).
- Monorepo: pnpm workspaces + Turborepo (JS side), uv (Python side).
- Infra: Docker Compose for local dev; GitHub Actions for CI.

## Brand

- Forest green `#102820` · Mint accent `#58E4AA` · Background `#F4F7F5`
- Geist (fallback Inter). Original geometric "T" mark.
- Interface language: **Spanish (Chile)**. Code, comments and commits: English.
- Money: CLP with `$1.234.567` formatting; UF shown with 2 decimals. Dates `dd-mm-aaaa`.
- Tone: plain language for non-accountants. Explain the term the first time it appears (e.g. "IVA débito — el IVA que cobraste en tus ventas").

## Conventions

- Branches: `feat/<issue>-short-name`, `fix/...`, `chore/...`. One GitHub issue per branch. PR into `main`; never push directly to `main`.
- Commits: Conventional Commits (`feat(api): ...`).
- Before opening a PR: `pnpm lint && pnpm typecheck && pnpm test` and `uv run pytest` must pass.
- Tax logic lives only in `services/api/app/tax/` as pure, deterministic, versioned functions with tests that pin every rate and every rounding rule.
- Monetary values are integers in CLP (no floats). Rounding follows the SII rule configured per rule version.
- New external integrations: add an interface in `services/api/app/integrations/ports.py` and a mock adapter first.

## Commands

See README.md. Short version:

```
pnpm install
cd services/api && uv sync && uv run python -m app.devdb && uv run alembic upgrade head && uv run python -m app.seed
uv run uvicorn app.main:app --port 8000      # API
pnpm --filter @tesorero/web dev              # http://localhost:3000
pnpm lint && pnpm typecheck && pnpm test     # web checks
cd services/api && uv run ruff check app tests && uv run pytest
```

`app.devdb` starts an embedded PostgreSQL 16 (no Docker needed). Reset demo data with `uv run python -m app.seed --reset`.
