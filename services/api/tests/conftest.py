"""Test harness: a throwaway PostgreSQL with the real migrations, RLS and seed data.

Uses TEST_OWNER_DATABASE_URL/TEST_DATABASE_URL when given (CI service container);
otherwise starts an embedded PostgreSQL via pgserver.
"""

import os
import shutil
import tempfile
import uuid
from pathlib import Path

import pytest

_tmp = Path(tempfile.mkdtemp(prefix="tesorero-test-"))

if os.environ.get("TEST_OWNER_DATABASE_URL"):
    OWNER_URL = os.environ["TEST_OWNER_DATABASE_URL"]
    APP_URL = os.environ["TEST_DATABASE_URL"]
else:
    from app.devdb import start

    OWNER_URL, APP_URL = start(_tmp / "pg", persistent=False)

os.environ.update({
    "OWNER_DATABASE_URL": OWNER_URL,
    "DATABASE_URL": APP_URL,
    "STORAGE_DIR": str(_tmp / "storage"),
    "DEMO_MODE": "true",
    "JWT_SECRET": "test-secret-test-secret-test-secret-00",
})

from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import create_engine, text  # noqa: E402
from sqlalchemy.orm import Session  # noqa: E402

from app.main import app  # noqa: E402
from app.seed.__main__ import COMPANIES, reset, seed, uid  # noqa: E402


def _migrate() -> None:
    cfg = Config(str(Path(__file__).resolve().parent.parent / "alembic.ini"))
    cfg.set_main_option("script_location",
                        str(Path(__file__).resolve().parent.parent / "migrations"))
    cfg.attributes["url"] = OWNER_URL
    eng = create_engine(OWNER_URL)
    with eng.connect() as c:
        exists = c.scalar(text("select to_regclass('public.tenants')"))
    eng.dispose()
    if not exists:
        command.upgrade(cfg, "head")


@pytest.fixture(scope="session", autouse=True)
def database():
    _migrate()
    yield
    shutil.rmtree(_tmp, ignore_errors=True)


@pytest.fixture(autouse=True)
def fresh_data(database):
    """Every test starts from the same seeded state."""
    eng = create_engine(OWNER_URL)
    with Session(eng) as s, s.begin():
        reset(s)
        seed(s)
    eng.dispose()


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def tenant_id(index: int) -> str:
    return str(uid(COMPANIES[index][0]))


def login(client: TestClient, email: str) -> dict:
    r = client.post("/api/auth/demo-login", json={"email": email})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['token']}"}


def as_tenant(headers: dict, index: int) -> dict:
    return {**headers, "X-Tenant-Id": tenant_id(index)}


CLIENT_A = "cliente@tesorero.demo"        # owner of tenant 0
CLIENT_B = "hola@altiplano.demo"          # owner of tenant 1
MARIA = "maria.fuentes@fyr.demo"          # assigned to tenants 0-3
JORGE = "jorge.lagos@fyr.demo"            # assigned to tenants 4-6
ADMIN = "admin@tesorero.demo"

__all__ = ["tenant_id", "login", "as_tenant", "uuid", "OWNER_URL", "APP_URL"]
