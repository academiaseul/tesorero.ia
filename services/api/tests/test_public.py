from tests.conftest import CLIENT_A, as_tenant, login

VALID = {"legal_name": "Nueva Empresa Demo SpA", "rut": "76.999.999-6", "giro": "Servicios",
         "plan": "pyme", "email": "nueva@empresa.demo", "full_name": "Persona Demo",
         "accept_synthetic": True}


def _valid_rut():
    from app.rut import check_digit
    return f"76999999-{check_digit(76_999_999)}"


def test_register_creates_tenant_and_assigns_lead_accountant(client):
    r = client.post("/api/public/register", json={**VALID, "rut": _valid_rut()})
    assert r.status_code == 201, r.text
    h = {"Authorization": f"Bearer {r.json()['token']}", "X-Tenant-Id": r.json()["tenant_id"]}
    t = client.get("/api/tenant", headers=h).json()
    assert t["legal_name"] == VALID["legal_name"] and t["accountant"]["is_lead"]
    assert client.post("/api/public/register",
                       json={**VALID, "rut": _valid_rut()}).status_code == 409


def test_register_rejects_bad_input(client):
    assert client.post("/api/public/register",
                       json={**VALID, "rut": "12.345.678-9"}).status_code == 422
    assert client.post("/api/public/register", json={**VALID, "rut": _valid_rut(),
                       "plan": "gratis"}).status_code == 422
    assert client.post("/api/public/register", json={**VALID, "rut": _valid_rut(),
                       "accept_synthetic": False}).status_code == 422


def test_register_has_no_credential_fields():
    from app.identity.router import RegisterIn
    fields = " ".join(RegisterIn.model_fields).lower()
    for word in ("clave", "password", "sii", "banco", "token", "certificado"):
        assert word not in fields


def test_upload_validates_content_signature(client):
    h = as_tenant(login(client, CLIENT_A), 0)
    ok = client.post("/api/documents", headers=h, data={"category": "factura",
                     "period": "2026-12"}, files={"file": ("f.pdf", b"%PDF-1.4 demo", "x/y")})
    assert ok.status_code == 201 and ok.json()["content_type"] == "application/pdf"
    bad = client.post("/api/documents", headers=h, data={"category": "factura",
                      "period": "2026-12"}, files={"file": ("f.pdf", b"MZ\x90\x00", "a/pdf")})
    assert bad.status_code == 415


def test_mock_sync_is_idempotent(client):
    h = as_tenant(login(client, CLIENT_A), 0)
    first = client.post("/api/integrations/sync", headers=h, json={"period": "2026-12"}).json()
    assert first["mock"] is True and first["created"] == 0  # seed already imported it


def test_demo_login_lists_only_synthetic_domains(client):
    users = client.get("/api/auth/demo-users").json()
    assert users and all(u["email"].endswith(".demo") for u in users)
