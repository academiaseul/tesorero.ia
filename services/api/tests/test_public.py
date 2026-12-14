from sqlalchemy import create_engine, text

from tests.conftest import ADMIN, APP_URL, CLIENT_A, OWNER_URL, as_tenant, login

# Fictitious company; the phone is in the obviously fake +56 9 0000 01xx range.
VALID = {"legal_name": "Nueva Empresa Demo SpA", "rut": "76.999.999-6", "giro": "Servicios",
         "plan": "pyme", "email": "nueva@empresa.demo", "full_name": "Persona Demo",
         "accept_synthetic": True, "address": "Av. Ficticia 4321, Oficina 7",
         "comuna": "Providencia", "city": "Santiago", "phone": "+56 9 0000 0199"}
PHONE_ERROR = "Celular inválido: usa el formato +56 9 1234 5678"


def _valid_rut(body: int = 76_999_999):
    from app.rut import check_digit
    return f"{body}-{check_digit(body)}"


def _register(client, n: int, **overrides):
    """Register the n-th fictitious company (distinct RUT and email per n)."""
    return client.post("/api/public/register", json={
        **VALID, "rut": _valid_rut(76_999_999 - n), "email": f"nueva{n}@empresa.demo",
        **overrides})


def _auth(r) -> dict:
    return {"Authorization": f"Bearer {r.json()['token']}", "X-Tenant-Id": r.json()["tenant_id"]}


def _messages(r) -> str:
    detail = r.json()["detail"]
    return " ".join(d["msg"] for d in detail) if isinstance(detail, list) else detail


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


def test_register_stores_contact_data(client):
    r = _register(client, 1, address="  Av. Ficticia 4321, Oficina 7  ", comuna=" Ñuñoa ",
                  city="Santiago", phone="9 0000 0199")
    assert r.status_code == 201, r.text
    h = _auth(r)
    t = client.get("/api/tenant", headers=h).json()
    assert (t["address"], t["comuna"], t["city"], t["phone"]) == (
        "Av. Ficticia 4321, Oficina 7", "Ñuñoa", "Santiago", "+56 9 0000 0199")
    me = client.get("/api/me", headers=h).json()
    assert me["tenants"][0]["phone"] == "+56 9 0000 0199"
    assert me["tenants"][0]["address"] == "Av. Ficticia 4321, Oficina 7"
    admin = client.get("/api/admin/tenants", headers=login(client, ADMIN)).json()
    row = next(a for a in admin if a["id"] == r.json()["tenant_id"])
    assert row["comuna"] == "Ñuñoa" and row["phone"] == "+56 9 0000 0199"
    # Stored normalized, so every spelling of the same number is one value in the DB.
    eng = create_engine(OWNER_URL)
    with eng.connect() as c:
        stored = c.scalar(text("select phone from tenants where id = :i"),
                          {"i": r.json()["tenant_id"]})
    eng.dispose()
    assert stored == "+56900000199"


def test_register_normalizes_phone_spellings(client):
    for n, raw in enumerate(["+56900000199", "56 9 0000-0199", "(+56) 9 0000.0199"], 1):
        r = _register(client, n, phone=raw)
        assert r.status_code == 201, r.text
        assert client.get("/api/tenant", headers=_auth(r)).json()["phone"] == "+56 9 0000 0199"


def test_register_phone_is_optional(client):
    for n, extra in enumerate([{"phone": ""}, {"phone": "   "}, {"phone": None}], 1):
        r = _register(client, n, **extra)
        assert r.status_code == 201, r.text
        assert client.get("/api/tenant", headers=_auth(r)).json()["phone"] is None
    body = {k: v for k, v in VALID.items() if k != "phone"}
    r = client.post("/api/public/register",
                    json={**body, "rut": _valid_rut(76_999_990), "email": "sin@telefono.demo"})
    assert r.status_code == 201, r.text
    assert client.get("/api/tenant", headers=_auth(r)).json()["phone"] is None


def test_register_rejects_invalid_phone(client):
    for raw in ["12345", "+56 2 2000 0101", "9 0000 010a", "+1 900 000 0101", 900000199]:
        r = _register(client, 1, phone=raw)
        assert r.status_code == 422, raw
        assert PHONE_ERROR in _messages(r)
    # Nothing was created along the way.
    assert _register(client, 1).status_code == 201


def test_register_requires_address_comuna_and_city(client):
    without_address = {k: v for k, v in VALID.items() if k != "address"}
    r = client.post("/api/public/register", json={**without_address, "rut": _valid_rut()})
    assert r.status_code == 422 and "Ingresa la dirección" in _messages(r)
    cases = [("address", "   ", "Ingresa la dirección"),
             ("address", None, "Ingresa la dirección"),
             ("address", "Av", "La dirección debe tener al menos 3 caracteres"),
             ("address", "x" * 201, "La dirección no puede superar 200 caracteres"),
             ("comuna", "", "Ingresa la comuna"),
             ("comuna", "Ñ", "La comuna debe tener al menos 2 caracteres"),
             ("city", " ", "Ingresa la ciudad"),
             ("city", "y" * 81, "La ciudad no puede superar 80 caracteres")]
    for field, value, message in cases:
        r = _register(client, 1, **{field: value})
        assert r.status_code == 422, (field, value)
        assert message in _messages(r), (field, value, r.text)


def test_register_rejects_control_characters_instead_of_failing(client):
    # PostgreSQL cannot store NUL: without validation these reached the insert and gave a 500.
    cases = [("address", "Av. Ficticia\x00 12", "La dirección tiene caracteres no válidos"),
             ("comuna", "Provi\x00dencia", "La comuna tiene caracteres no válidos"),
             ("city", "Santiago\x1b", "La ciudad tiene caracteres no válidos"),
             ("legal_name", "Empresa\x00 Demo SpA", "La razón social tiene caracteres no válidos"),
             ("giro", "Servicios\x00", "El giro tiene caracteres no válidos"),
             ("full_name", "Persona\x00 Demo", "El nombre tiene caracteres no válidos")]
    for field, value, message in cases:
        r = _register(client, 1, **{field: value})
        assert r.status_code == 422, (field, r.text)
        assert message in _messages(r), (field, r.text)


def test_register_collapses_whitespace_in_contact_fields(client):
    r = _register(client, 1, address="Av. Ficticia\t4321,\n  Oficina 7", comuna="Las\u00a0Condes")
    assert r.status_code == 201, r.text
    t = client.get("/api/tenant", headers=_auth(r)).json()
    assert (t["address"], t["comuna"]) == ("Av. Ficticia 4321, Oficina 7", "Las Condes")


def test_register_function_cannot_be_tricked_by_temp_tables():
    # A runtime-role session shadows audit_log with a temp table. With pg_temp searched first
    # (the default when search_path does not list it) the SECURITY DEFINER function would
    # write the audit row there and the registration would go unaudited.
    import uuid

    tid = uuid.uuid4()
    app_eng = create_engine(APP_URL)
    with app_eng.connect() as c:
        c.execute(text("create temp table audit_log (id uuid, tenant_id uuid, actor_id uuid, "
                       "actor_label text, action text, entity text, entity_id text)"))
        c.execute(text("grant all on pg_temp.audit_log to public"))
        c.execute(text(
            "select app_register_company(p_tenant_id => :t, p_user_id => :u, "
            "p_legal_name => 'Sombra Demo SpA', p_rut => :r, p_giro => 'Servicios', "
            "p_plan => 'pyme', p_email => 'sombra@empresa.demo', p_full_name => 'Persona Demo', "
            "p_address => 'Av. Ficticia 1', p_comuna => 'Arica', p_city => 'Arica', "
            "p_phone => null)"), {"t": tid, "u": uuid.uuid4(), "r": _valid_rut(76_999_980)})
        assert c.scalar(text("select count(*) from pg_temp.audit_log")) == 0
        c.commit()
    app_eng.dispose()
    owner = create_engine(OWNER_URL)
    with owner.connect() as c:
        audited = c.scalar(text("select count(*) from audit_log where tenant_id = :t "
                                "and action = 'tenant.registered'"), {"t": tid})
    owner.dispose()
    assert audited == 1


def test_seed_tenants_have_fictitious_contact_data(client):
    t = client.get("/api/tenant", headers=as_tenant(login(client, CLIENT_A), 0)).json()
    assert t["address"] == "Av. Ficticia 1234, Oficina 56"
    assert (t["comuna"], t["city"]) == ("Providencia", "Santiago")
    assert t["phone"] == "+56 9 0000 0101"
    admin = client.get("/api/admin/tenants", headers=login(client, ADMIN)).json()
    phones = [a["phone"] for a in admin]
    assert len(set(phones)) == len(admin) and all(p.startswith("+56 9 0000 01") for p in phones)
    assert all(a["address"] and a["comuna"] and a["city"] for a in admin)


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
