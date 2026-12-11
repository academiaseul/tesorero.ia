"""Acceptance criterion 3/5: tenant A can never read or write tenant B's data.

Two layers are tested independently:
- API layer: every tenant-scoped endpoint, with a foreign X-Tenant-Id, must refuse.
- Database layer: with the runtime role and a client context, RLS alone must hide and
  block foreign rows even for queries with no WHERE clause.
"""

import uuid
from datetime import date

import pytest
from sqlalchemy import create_engine, func, select, text
from sqlalchemy.exc import DBAPIError
from sqlalchemy.orm import Session

from app.core.db import set_rls_context
from app.models import AuditLog, Document, F29Return, Movement, Tenant
from app.seed.__main__ import uid
from tests.conftest import (
    ADMIN,
    APP_URL,
    CLIENT_A,
    CLIENT_B,
    JORGE,
    MARIA,
    as_tenant,
    login,
    tenant_id,
)

TENANT_GETS = [
    "/api/tenant",
    "/api/movements?period=2026-11",
    "/api/summary?period=2026-11",
    "/api/documents",
    "/api/f29/2026-11",
]
TENANT_POSTS = [
    ("/api/movements", {"doc_type": "factura_compra", "counterparty_name": "X Demo",
                        "category": "otros", "issue_date": "2026-12-05", "net_amount": 1000}),
    ("/api/f29/2026-11/transition", {"action": "submit"}),
    ("/api/assistant/chat", {"message": "¿cuánto IVA pago?", "period": "2026-12"}),
    ("/api/integrations/sync", {"period": "2026-12"}),
]


@pytest.mark.parametrize("path", TENANT_GETS)
def test_client_cannot_read_other_tenant(client, path):
    h = as_tenant(login(client, CLIENT_A), 1)
    assert client.get(path, headers=h).status_code == 404


@pytest.mark.parametrize("path,body", TENANT_POSTS)
def test_client_cannot_write_other_tenant(client, path, body):
    h = as_tenant(login(client, CLIENT_A), 1)
    assert client.post(path, json=body, headers=h).status_code == 404


@pytest.mark.parametrize("path", TENANT_GETS)
def test_unassigned_accountant_cannot_read(client, path):
    h = as_tenant(login(client, JORGE), 0)  # Jorge is not assigned to tenant 0
    assert client.get(path, headers=h).status_code == 404


def test_nonexistent_tenant_looks_the_same_as_foreign(client):
    h = {**login(client, CLIENT_A), "X-Tenant-Id": str(uuid.uuid4())}
    assert client.get("/api/tenant", headers=h).status_code == 404


def test_cross_tenant_document_download_by_id(client):
    doc_id = uid("Café Altiplano Ficticio SpA-doc-0")
    h = as_tenant(login(client, CLIENT_A), 0)
    r = client.get(f"/api/documents/{doc_id}/download", headers=h)
    assert r.status_code == 404
    # The owner can download it.
    hb = as_tenant(login(client, CLIENT_B), 1)
    assert client.get(f"/api/documents/{doc_id}/download", headers=hb).status_code == 200


def test_cross_tenant_movement_delete_by_id(client):
    hb = as_tenant(login(client, CLIENT_B), 1)
    created = client.post("/api/movements", headers=hb, json={
        "doc_type": "factura_compra", "counterparty_name": "Proveedor Demo",
        "category": "insumos", "issue_date": "2026-12-03", "net_amount": 10_000}).json()
    ha = as_tenant(login(client, CLIENT_A), 0)
    assert client.delete(f"/api/movements/{created['id']}", headers=ha).status_code == 404
    assert client.delete(f"/api/movements/{created['id']}", headers=hb).status_code == 204


def test_unauthenticated_is_rejected(client):
    for path in TENANT_GETS + ["/api/me", "/api/admin/tenants", "/api/contador/cartera"]:
        assert client.get(path).status_code == 401


def test_forged_token_is_rejected(client):
    import jwt
    forged = jwt.encode({"sub": str(uid(ADMIN)), "kind": "admin"}, "wrong", algorithm="HS256")
    r = client.get("/api/admin/tenants", headers={"Authorization": f"Bearer {forged}"})
    assert r.status_code == 401


def test_role_boundaries(client):
    c = login(client, CLIENT_A)
    assert client.get("/api/admin/tenants", headers=c).status_code == 403
    assert client.get("/api/contador/cartera", headers=c).status_code == 403
    a = login(client, MARIA)
    assert client.get("/api/admin/audit", headers=a).status_code == 403


def test_accountant_cartera_only_lists_assigned(client):
    r = client.get("/api/contador/cartera", headers=login(client, MARIA)).json()
    assert {t["id"] for t in r["tenants"]} == {tenant_id(i) for i in range(4)}


def test_admin_manages_tenants_but_cannot_read_books(client):
    h = login(client, ADMIN)
    assert len(client.get("/api/admin/tenants", headers=h).json()) == 8
    # Admin is not a tenant actor: tenant-scoped accounting endpoints are refused.
    assert client.get("/api/movements?period=2026-11",
                      headers=as_tenant(h, 0)).status_code in (403, 404)


# ------------------------------------------------------------------ database layer (RLS)

def _app_session() -> Session:
    return Session(create_engine(APP_URL))


def test_runtime_role_is_not_superuser():
    with _app_session() as s:
        row = s.execute(text(
            "select rolsuper, rolbypassrls from pg_roles where rolname = current_user")).one()
        assert row == (False, False)
        owned = s.scalar(text("select count(*) from pg_tables where schemaname = 'public' "
                              "and tableowner = current_user"))
        assert owned == 0, "runtime role must not own tables (owners bypass RLS)"


@pytest.mark.parametrize("model", [Movement, Document, F29Return])
def test_rls_hides_foreign_rows_without_where_clause(model):
    with _app_session() as s, s.begin():
        set_rls_context(s, user_id=str(uid(CLIENT_A)), role="client",
                        tenant_id=tenant_id(0))
        tenants = set(s.scalars(select(model.tenant_id).distinct()))
        assert tenants == {uuid.UUID(tenant_id(0))}


def test_rls_without_context_sees_nothing():
    with _app_session() as s, s.begin():
        for model in (Movement, Document, F29Return, Tenant, AuditLog):
            assert s.scalar(select(func.count()).select_from(model)) == 0


def test_rls_blocks_insert_into_foreign_tenant():
    with _app_session() as s:
        with pytest.raises(DBAPIError):
            with s.begin():
                set_rls_context(s, user_id=str(uid(CLIENT_A)), role="client",
                                tenant_id=tenant_id(0))
                s.add(Movement(tenant_id=uuid.UUID(tenant_id(1)), kind="expense",
                               doc_type="factura_compra", counterparty_name="X",
                               category="otros", issue_date=date(2026, 12, 1),
                               period="2026-12", total_amount=1))
                s.flush()


def test_rls_blocks_spoofed_tenant_context():
    """Even if the app set a foreign tenant id, membership is re-checked in the DB."""
    with _app_session() as s, s.begin():
        set_rls_context(s, user_id=str(uid(CLIENT_A)), role="client",
                        tenant_id=tenant_id(1))
        assert s.scalar(select(func.count()).select_from(Movement)) == 0


def test_rls_admin_cannot_read_movements():
    with _app_session() as s, s.begin():
        set_rls_context(s, user_id=str(uid(ADMIN)), role="admin", tenant_id=None)
        assert s.scalar(select(func.count()).select_from(Movement)) == 0
        assert s.scalar(select(func.count()).select_from(Tenant)) == 8


def test_audit_log_is_append_only():
    with _app_session() as s:
        with pytest.raises(DBAPIError):
            with s.begin():
                set_rls_context(s, user_id=str(uid(ADMIN)), role="admin", tenant_id=None)
                s.execute(text("delete from audit_log"))
        with pytest.raises(DBAPIError):
            with s.begin():
                set_rls_context(s, user_id=str(uid(ADMIN)), role="admin", tenant_id=None)
                s.execute(text("update audit_log set action = 'x'"))
