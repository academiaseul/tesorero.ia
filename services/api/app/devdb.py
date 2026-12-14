"""Local PostgreSQL without Docker (dev/test only).

Starts an embedded PostgreSQL 16 (via `pgserver`) in services/api/.pgdata, creates the
`tesorero` database and writes the connection strings into services/api/.env.
With Docker available, use `docker compose up db` instead.
"""

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def start(data_dir: Path, *, persistent: bool = True) -> tuple[str, str]:
    import pgserver
    from sqlalchemy import create_engine, text

    srv = pgserver.get_server(str(data_dir), cleanup_mode=None if persistent else "stop")
    base = srv.get_uri()  # postgresql://postgres:@host:port/postgres
    hostport = base.split("@", 1)[1].rsplit("/", 1)[0]
    admin = create_engine(f"postgresql+psycopg://postgres:@{hostport}/postgres",
                          isolation_level="AUTOCOMMIT")
    with admin.connect() as conn:
        # Mirror hosted Postgres (Neon/RDS): the schema owner is NOT a superuser.
        if not conn.scalar(text("select 1 from pg_roles where rolname = 'tesorero_owner'")):
            conn.execute(text("create role tesorero_owner login createrole nosuperuser"))
        if not conn.scalar(text("select 1 from pg_database where datname = 'tesorero'")):
            conn.execute(text("create database tesorero owner tesorero_owner"))
    admin.dispose()
    owner = f"postgresql+psycopg://tesorero_owner:@{hostport}/tesorero"
    app = f"postgresql+psycopg://tesorero_app:tesorero_app_dev@{hostport}/tesorero"
    return owner, app


def main() -> None:
    owner, app = start(ROOT / ".pgdata")
    env = ROOT / ".env"
    lines = [line for line in (env.read_text().splitlines() if env.exists() else [])
             if not line.startswith(("DATABASE_URL=", "OWNER_DATABASE_URL="))]
    lines += [f"OWNER_DATABASE_URL={owner}", f"DATABASE_URL={app}"]
    env.write_text("\n".join(lines) + "\n")
    print(f"PostgreSQL listo. Conexión de la app: {app}", file=sys.stderr)


if __name__ == "__main__":
    main()
