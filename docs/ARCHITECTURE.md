# Tesorero.ai — Architecture (proposal v0.1, 11-12-2026)

Status: **PROPOSED — awaiting approval**. Nothing has been implemented.

## 1. Principles

1. **The AI proposes and FyR decides.** Deterministic engines produce the numbers, the AI explains them and a FyR professional approves them.
2. **Read-only by default.** Integrations only read data. Declaring, signing, issuing or paying is always a human action.
3. **Every figure can be traced** to its source document, the rule version that produced it and the person who approved it.
4. **Modular monolith first.** There is one backend with strict internal modules. We split into services only when load or team structure requires it.
5. **Provider-neutral integrations.** Emisso, SII, banks, Previred and ERPs sit behind ports. Mock adapters come first.

## 2. System context

```
 ┌──────────────┐ ┌────────────────────────────────────────────┐
 │  FyR website │ │ Tesorero.ai web (Next.js)                   │
 │  apps/fyr    │ │  (marketing) · /app cliente · /contador ·   │
 └──────┬───────┘ │  /admin                                      │
        │         └───────────────┬─────────────────────────────┘
        │ contact form            │ HTTPS · JWT (httpOnly cookie) via BFF
        ▼                         ▼
 ┌───────────────────────────────────────────────────────────────┐
 │ API (FastAPI) · auth · RBAC · tenant context · audit           │
 │ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌────────┐ │
 │ │identity  │ │ledger    │ │documents │ │tax (F29) │ │ai      │ │
 │ │tenants   │ │movements │ │storage   │ │workflow  │ │assist. │ │
 │ └──────────┘ └──────────┘ └──────────┘ └──────────┘ └────────┘ │
 │ ┌──────────┐ ┌──────────────────────────────────────────────┐  │
 │ │operations│ │ integrations (ports) → mock Emisso, mock SII │  │
 │ │billing   │ │ (real adapters only after API is verified)   │  │
 │ └──────────┘ └──────────────────────────────────────────────┘  │
 └───────────────┬───────────────────────────────┬───────────────┘
                 ▼                               ▼
       PostgreSQL 16 (RLS)            S3-compatible object storage
       tenant isolation · audit log   (MinIO local) encrypted docs
```

## 3. Repository structure

```
tesorero.ia/
├─ CLAUDE.md
├─ docs/                      ARCHITECTURE.md · SPRINT-0.md · adr/ · LIMITATIONS.md
├─ apps/
│  ├─ tesorero/               Next.js: landing, planes, registro, portals
│  │  └─ src/app/
│  │     ├─ (marketing)/      /, /planes, /cotizador, /registro, /ingresar, /blog (ES/EN)
│  │     ├─ sitemap.ts, robots.ts, opengraph-image.tsx   SEO (indexing behind a flag)
│  │     ├─ app/              portal cliente: resumen, movimientos, documentos,
│  │     │                    impuestos, asistente, mi-contador
│  │     ├─ contador/         portal FyR: cartera, cola de revisión, F29 review
│  │     └─ admin/            tenants, usuarios, auditoría, integraciones
│  └─ fyr/                    Next.js: renewed FyR website
├─ packages/
│  ├─ ui/                     design system: tokens, shadcn components, logo
│  ├─ api-client/             typed client generated from FastAPI OpenAPI
│  └─ config/                 shared eslint / tsconfig / tailwind preset
├─ services/
│  └─ api/                    FastAPI
│     ├─ app/
│     │  ├─ core/             settings, security, tenant context, audit
│     │  ├─ identity/         users, roles, tenants, firm assignments
│     │  ├─ ledger/           movements (ingresos/gastos), categories
│     │  ├─ documents/        upload metadata, storage port
│     │  ├─ tax/              deterministic engine: rules/, f29.py, versions
│     │  ├─ workflow/         monthly close + F29 state machine
│     │  ├─ ai/               assistant: tool-calling over engine, LLM port
│     │  ├─ integrations/     ports.py + mock_emisso/ + mock_sii/
│     │  └─ seed/             synthetic data generator
│     ├─ migrations/          Alembic (incl. RLS policies)
│     └─ tests/
├─ infra/                     docker-compose.yml, Dockerfiles
└─ .github/workflows/         ci.yml
```

**Why two Next.js apps?** The FyR site is a separate brand on a separate domain with its own release cadence and content owners. The three portals share auth, layout and design system, so they live in one app and are separated by route segment and RBAC middleware.

## 4. Multi-tenancy and access control

- **Tenant** = one client company (contribuyente). It is identified by `tenant_id` (UUID). A synthetic RUT is only an attribute.
- **Firm** = an accounting firm (FyR). Accountants belong to a firm and are *assigned* to tenants.
- Roles: `client_owner`, `client_member`, `accountant`, `accountant_lead`, `platform_admin`.
- Enforcement in three layers:
  1. API dependency resolves `(user, active_tenant)` and checks role/assignment.
  2. Each DB session runs `SET LOCAL app.tenant_id` and `app.user_id`.
  3. PostgreSQL RLS policies on every tenant-owned table: `tenant_id = current_setting('app.tenant_id')`. Accountants get access only through `firm_assignments`.
- An automated **isolation test suite** tries cross-tenant reads and writes on every endpoint. These tests must fail closed.
- Sprint 0 auth uses seeded synthetic demo users and a role switcher. Production auth (email + MFA, or an IdP) gets its own ADR later.

## 5. Accounting and tax engine (deterministic)

- Movements are stored as integer CLP: net, IVA and total, plus document type (factura afecta/exenta, boleta, boleta de honorarios, nota de crédito).
- `tax/rules/<year>.py` holds versioned parameters: IVA rate, PPM rate (per company), retención de honorarios rate and rounding rules. **FyR must sign off on every parameter before it is used for a real client.**
- `f29.compute(tenant, period, rule_version) -> F29Draft` is a pure function. It produces débito fiscal, crédito fiscal, remanente, PPM, retenciones and the total a pagar. Each line carries references to its source movements.
- Property-based tests and golden-file tests cover every rule version.

### F29 workflow (state machine)

```
borrador ──(cliente confirma documentos)──▶ en_revision
en_revision ──(contador aprueba)──▶ aprobado
en_revision ──(contador devuelve con comentario)──▶ borrador
aprobado ──(humano declara en SII fuera del sistema, registra folio)──▶ declarado
```
- `aprobado` requires the `accountant` role, a recalculation hash that matches the current data, and an audit entry.
- No transition calls SII. The system has **no submission capability**.

## 6. AI assistant

- An LLM port (`ai/llm.py`) with a **mock provider in Sprint 0** (scripted, deterministic answers). A real provider is chosen later. The reference diagram mentions Qwen, so the provider is pending a decision on data residency and Ley 21.719.
- The assistant answers by calling **engine tools** (`get_period_summary`, `get_f29_draft`, `list_pending_documents`), never by doing arithmetic itself.
- Output guard: every number in the response must match a value returned by a tool in that turn. Otherwise the response is replaced with a handoff to the accountant.
- Tax advice is out of scope. Substantive questions are routed to "Mi contador" with a conversation summary.
- Client data is never used to train models.

## 7. Integrations

`integrations/ports.py` defines `AccountingDataProvider`, with operations to list documents for a period (RCV-like), get the company profile and get the tax status. Sprint 0 ships `MockEmissoAdapter` with fixtures shaped after the *publicly documented* concepts (RCV, DTE). It is not modeled on any private Emisso API. A real adapter is built only after the API contract and access are verified and approved.

## 8. Security and compliance baseline

- Data protection designed to align with Chile's Ley 21.719 (in force from Dec 2026): data minimization, purpose limitation, access logs and data-subject requests (export and delete per tenant).
- Encryption in transit (TLS) and at rest (DB volume + object storage). Secrets come from env and are never committed.
- An append-only `audit_log` table, with no UPDATE or DELETE grants for the app role.
- Demo mode flag `DEMO_MODE=true`: it disables credential fields, shows a "Datos ficticios" banner and blocks file types other than PDF/XML/PNG/JPG.
- Dependency scanning (Dependabot) and secret scanning in CI.

## 9. CI/CD

GitHub Actions on every PR runs install, lint, typecheck, unit tests (web + api), API tests against a Postgres service container, isolation tests and the Next build. There is **no deploy job** until a human-approved environment is defined.
