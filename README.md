# Tesorero.ai — Contabilidad Simplificada (MVP 0.1)

AI-native accounting for Chilean pymes and independientes, with professional supervision by FyR Consultores y Auditores.

> **Prototype with synthetic data only.** Never enter real RUTs, documents, SII keys or bank data. See [docs/LIMITATIONS.md](docs/LIMITATIONS.md).

| Path | What |
|---|---|
| `apps/tesorero` | Next.js: landing, planes, cotizador FyR, registro, blog (public site in Spanish and English), client portal `/app`, accountant portal `/contador`, admin `/admin` |
| `apps/fyr` | Next.js: renewed FyR website (structural placeholder in Sprint 0) |
| `packages/ui` | Design system: tokens, components, es-CL formatters |
| `services/api` | FastAPI: identity + RLS, ledger, documents, F29 engine and workflow, assistant, mock Emisso |
| `infra` | Docker Compose (local only) |

Read [CLAUDE.md](CLAUDE.md), [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) and [docs/SPRINT-0.md](docs/SPRINT-0.md).

## Run locally (without Docker)

Requirements: Node 22+, pnpm 9, [uv](https://docs.astral.sh/uv/).

```powershell
pnpm install
cd services/api
uv sync
uv run python -m app.devdb        # embedded PostgreSQL 16, writes .env
uv run alembic upgrade head
uv run python -m app.seed
uv run uvicorn app.main:app --port 8000
```

In a second terminal:

```powershell
pnpm --filter @tesorero/web dev   # http://localhost:3000
pnpm --filter @tesorero/fyr dev   # http://localhost:3001
```

With Docker: `docker compose -f infra/docker-compose.yml up` starts Postgres and the API. This path has not been tested yet.

## Tests

```powershell
pnpm lint; pnpm typecheck; pnpm test; pnpm build
cd services/api; uv run ruff check app tests; uv run pytest
```

The API suite runs against a throwaway PostgreSQL with the real migrations and RLS. It covers tenant isolation at the API and database layers, F29 golden values, the approval workflow, the assistant's number guard, registration and uploads.

## Demo

See [docs/DEMO.md](docs/DEMO.md) for a 5-minute walkthrough of the client, accountant and admin flows.
