"""Acceptance criterion 4/5/6: deterministic F29 draft + professional approval + audit."""

from pathlib import Path

from tests.conftest import ADMIN, CLIENT_A, CLIENT_B, MARIA, as_tenant, login


def _client(client):
    return as_tenant(login(client, CLIENT_A), 0)


def _maria(client):
    return as_tenant(login(client, MARIA), 0)


def test_f29_lines_link_to_source_movements(client):
    h = _client(client)
    f29 = client.get("/api/f29/2026-11", headers=h).json()
    movements = {m["id"]: m for m in client.get("/api/movements?period=2026-11",
                                                headers=h).json()}
    debits = next(line for line in f29["lines"] if line["code"] == "538")
    assert debits["sources"] and all(s in movements for s in debits["sources"])
    expected = sum(m["iva_amount"] * (-1 if m["doc_type"] == "nota_credito_emitida" else 1)
                   for m in movements.values()
                   if m["doc_type"] in ("factura_venta", "boleta_venta", "nota_credito_emitida"))
    assert debits["amount"] == expected
    assert f29["validated_rules"] is False


def test_full_happy_path_with_audit(client):
    h = _client(client)
    assert client.get("/api/f29/2026-11", headers=h).json()["status"] == "borrador"
    r = client.post("/api/f29/2026-11/transition", headers=h, json={"action": "submit"})
    assert r.json()["status"] == "en_revision"

    # The client cannot approve their own return.
    r = client.post("/api/f29/2026-11/transition", headers=h, json={"action": "approve"})
    assert r.status_code == 403

    m = _maria(client)
    r = client.post("/api/f29/2026-11/transition", headers=m,
                    json={"action": "approve", "comment": "Revisado"})
    assert r.status_code == 200 and r.json()["status"] == "aprobado"
    assert r.json()["approved_by"]

    r = client.post("/api/f29/2026-11/transition", headers=m, json={"action": "mark_filed"})
    assert r.status_code == 422  # folio required
    r = client.post("/api/f29/2026-11/transition", headers=m,
                    json={"action": "mark_filed", "folio": "DEMO-123"})
    assert r.json()["status"] == "declarado"

    log = client.get("/api/admin/audit", headers=login(client, ADMIN)).json()
    actions = [e["action"] for e in log]
    for a in ("f29.submit", "f29.approve", "f29.mark_filed"):
        assert a in actions
    approve = next(e for e in log if e["action"] == "f29.approve")
    assert approve["actor"] == MARIA and approve["data"]["input_hash"]


def test_return_requires_comment_and_reopens(client):
    m = as_tenant(login(client, MARIA), 1)  # tenant 1 seeded en_revision
    assert client.post("/api/f29/2026-11/transition", headers=m,
                       json={"action": "return"}).status_code == 422
    r = client.post("/api/f29/2026-11/transition", headers=m,
                    json={"action": "return", "comment": "Falta la cartola"})
    assert r.json()["status"] == "borrador"
    assert r.json()["reviewer_comment"] == "Falta la cartola"
    hb = as_tenant(login(client, CLIENT_B), 1)
    assert client.get("/api/f29/2026-11", headers=hb).json()["reviewer_comment"]


def test_approval_blocked_when_data_changed(client, monkeypatch):
    """If movements change after submission, the approved hash would not match."""
    from sqlalchemy import create_engine, text

    from tests.conftest import OWNER_URL, tenant_id

    m = as_tenant(login(client, MARIA), 1)
    eng = create_engine(OWNER_URL)
    with eng.begin() as c:  # simulate a late change underneath the reviewer
        c.execute(text("update movements set net_amount = net_amount + 1000, "
                       "iva_amount = iva_amount + 190, total_amount = total_amount + 1190 "
                       "where id = (select id from movements where tenant_id = :t and "
                       "period = '2026-11' and doc_type = 'factura_venta' limit 1)"),
                  {"t": tenant_id(1)})
    eng.dispose()
    r = client.post("/api/f29/2026-11/transition", headers=m, json={"action": "approve"})
    assert r.status_code == 409


def test_period_locked_while_in_review(client):
    h = _client(client)
    client.post("/api/f29/2026-11/transition", headers=h, json={"action": "submit"})
    r = client.post("/api/movements", headers=h, json={
        "doc_type": "factura_compra", "counterparty_name": "Proveedor Demo",
        "category": "insumos", "issue_date": "2026-11-15", "net_amount": 10_000})
    assert r.status_code == 409


def test_new_movement_recalculates_draft(client):
    h = _client(client)
    before = client.get("/api/f29/2026-11", headers=h).json()
    r = client.post("/api/movements", headers=h, json={
        "doc_type": "factura_venta", "counterparty_name": "Cliente Demo",
        "category": "ventas", "issue_date": "2026-11-20", "net_amount": 100_000,
        "iva_amount": 999_999})  # client-supplied IVA must be ignored
    assert r.status_code == 201 and r.json()["iva_amount"] == 19_000
    after = client.get("/api/f29/2026-11", headers=h).json()
    debit = lambda f: next(x["amount"] for x in f["lines"] if x["code"] == "538")  # noqa: E731
    assert debit(after) - debit(before) == 19_000
    assert after["input_hash"] != before["input_hash"]


def test_no_outbound_submission_code_paths():
    """Criterion 6: the backend has no HTTP client and no SII submission capability."""
    app_dir = Path(__file__).resolve().parent.parent / "app"
    forbidden = ("import httpx", "import requests", "urllib.request", "import aiohttp",
                 "smtplib", "def submit_to_sii", "def declarar")
    for path in app_dir.rglob("*.py"):
        source = path.read_text(encoding="utf-8")
        for token in forbidden:
            assert token not in source, f"{token!r} found in {path}"
