"""Synthetic demo data. Every name, RUT and amount here is fictitious.

Usage: python -m app.seed [--reset]
Runs as the table owner (OWNER_DATABASE_URL), so it bypasses RLS by design.
"""

import random
import sys
import uuid
from datetime import UTC, date, datetime

from sqlalchemy import create_engine, select, text
from sqlalchemy.orm import Session

from app.core.config import get_settings
from app.documents.storage import get_storage
from app.integrations.mock_emisso import MockEmissoAdapter
from app.models import (
    Document,
    F29Return,
    Firm,
    FirmAssignment,
    Membership,
    Movement,
    Tenant,
    User,
)
from app.rut import check_digit
from app.tax.f29 import MovementIn, compute
from app.tax.rules import rules_for_period

NS = uuid.UUID("6f1b8f4e-6c0a-4d5e-9a57-7e1a7f0c0001")


def uid(name: str) -> uuid.UUID:
    return uuid.uuid5(NS, name)


def rut(body: int) -> str:
    return f"{body}-{check_digit(body)}"


FIRM = ("FyR Consultores y Auditores (demo)",)
ADMIN = ("admin@tesorero.demo", "Administración Tesorero")
ACCOUNTANTS = [
    ("maria.fuentes@fyr.demo", "María Fuentes", True),
    ("jorge.lagos@fyr.demo", "Jorge Lagos", False),
    ("camila.vera@fyr.demo", "Camila Vera", False),
]
# (legal_name, rut_body, giro, plan, ppm_bp, owner_email, owner_name, accountant_idx, nov_status)
COMPANIES = [
    ("Mi Empresa Demo SpA", 76_123_456, "Servicios de consultoría", "pyme", 25,
     "cliente@tesorero.demo", "Valentina Rojas", 0, "borrador"),
    ("Café Altiplano Ficticio SpA", 76_234_567, "Cafetería y pastelería", "esencial", 25,
     "hola@altiplano.demo", "Tomás Quispe", 0, "en_revision"),
    ("Estudio Lumen Demo Ltda", 76_345_678, "Diseño y fotografía", "pyme", 50,
     "contacto@lumen.demo", "Isidora Muñoz", 0, "en_revision"),
    ("Ferretería Los Aromos Ficticia SpA", 76_456_789, "Venta de artículos de ferretería",
     "pyme_plus", 25, "ventas@losaromos.demo", "Pedro Contreras", 0, "aprobado"),
    ("Transportes Austral Demo SpA", 77_123_456, "Transporte de carga por carretera",
     "pyme_plus", 100, "flota@austral.demo", "Rodrigo Paredes", 1, "declarado"),
    ("Clínica Dental Sonrisa Ficticia SpA", 77_234_567, "Servicios odontológicos", "pyme",
     25, "admin@sonrisa.demo", "Francisca Leiva", 1, "en_revision"),
    ("Agencia Nómade Demo SpA", 77_345_678, "Publicidad digital", "pyme", 50,
     "equipo@nomade.demo", "Benjamín Torres", 1, "borrador"),
    ("Panadería La Espiga Ficticia Ltda", 77_456_789, "Elaboración de pan", "esencial", 25,
     "pedidos@laespiga.demo", "Josefa Araya", 2, "borrador"),
]
# Contact data per company: (address, comuna, city). Street names are fictitious; comunas
# and cities are public place names. Phones are generated as +56 9 0000 01NN (fictitious).
CONTACTS = {
    "Mi Empresa Demo SpA": ("Av. Ficticia 1234, Oficina 56", "Providencia", "Santiago"),
    "Café Altiplano Ficticio SpA": ("Calle Demo 455, Local 3", "Arica", "Arica"),
    "Estudio Lumen Demo Ltda": ("Pasaje Ficticio 78", "Ñuñoa", "Santiago"),
    "Ferretería Los Aromos Ficticia SpA": ("Camino Demo 2050", "Concepción", "Concepción"),
    "Transportes Austral Demo SpA": ("Ruta Ficticia 5 Sur Km 12", "Puerto Montt",
                                     "Puerto Montt"),
    "Clínica Dental Sonrisa Ficticia SpA": ("Av. Demo 880, Piso 4", "Viña del Mar",
                                            "Viña del Mar"),
    "Agencia Nómade Demo SpA": ("Calle Ficticia 321, Oficina 1203", "Las Condes",
                                "Santiago"),
    "Panadería La Espiga Ficticia Ltda": ("Av. Ficticia 99", "Temuco", "Temuco"),
}


def demo_phone(index: int) -> str:
    """Obviously fictitious mobile in stored form: +56900000101, +56900000102, ..."""
    return f"+569{101 + index:08d}"


PERIODS = [f"2026-{m:02d}" for m in range(1, 13)]
F29_PERIOD = "2026-11"


def tiny_pdf(title: str) -> bytes:
    body = f"BT /F1 12 Tf 72 720 Td ({title} - DOCUMENTO FICTICIO) Tj ET".encode()
    return (b"%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj\n"
            b"2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj\n"
            b"3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 612 792]/Contents 4 0 R"
            b"/Resources<</Font<</F1 5 0 R>>>>>>endobj\n"
            b"4 0 obj<</Length " + str(len(body)).encode() + b">>stream\n" + body +
            b"\nendstream endobj\n5 0 obj<</Type/Font/Subtype/Type1/BaseFont/Helvetica>>endobj\n"
            b"trailer<</Root 1 0 R>>\n%%EOF\n")


def reset(session: Session) -> None:
    session.execute(text(
        "truncate audit_log, f29_returns, movements, documents, firm_assignments, "
        "memberships, users, tenants, firms cascade"))


def seed(session: Session) -> None:
    import hashlib

    firm = Firm(id=uid("firm"), name=FIRM[0])
    session.add(firm)
    session.add(User(id=uid(ADMIN[0]), email=ADMIN[0], full_name=ADMIN[1], kind="admin"))
    accountants = []
    for email, name, lead in ACCOUNTANTS:
        u = User(id=uid(email), email=email, full_name=name, kind="accountant",
                 firm_id=firm.id, is_lead=lead)
        session.add(u)
        accountants.append(u)
    session.flush()

    provider = MockEmissoAdapter()
    storage = get_storage()
    rng = random.Random(2026)

    for index, (legal, body, giro, plan, ppm_bp, email, owner, acc_idx,
                nov_status) in enumerate(COMPANIES):
        address, comuna, city = CONTACTS[legal]
        t = Tenant(id=uid(legal), legal_name=legal, rut=rut(body), giro=giro,
                   regimen="pro_pyme_general", ppm_rate_bp=ppm_bp, plan=plan, is_synthetic=True,
                   address=address, comuna=comuna, city=city, phone=demo_phone(index))
        session.add(t)
        u = User(id=uid(email), email=email, full_name=owner, kind="client")
        session.add(u)
        session.flush()
        session.add(Membership(user_id=u.id, tenant_id=t.id, role="client_owner"))
        session.add(FirmAssignment(user_id=accountants[acc_idx].id, tenant_id=t.id,
                                   firm_id=firm.id))

        by_period: dict[str, list[Movement]] = {}
        for period in PERIODS:
            for d in provider.list_documents(company_rut=t.rut, period=period):
                m = Movement(
                    id=uuid.uuid4(), tenant_id=t.id, kind=d.kind, doc_type=d.doc_type,
                    folio=d.folio, counterparty_name=d.counterparty_name,
                    counterparty_rut=d.counterparty_rut, description="", category=d.category,
                    issue_date=d.issue_date, period=period, net_amount=d.net_amount,
                    exempt_amount=d.exempt_amount, iva_amount=d.iva_amount,
                    total_amount=d.total_amount, source=provider.name)
                session.add(m)
                by_period.setdefault(period, []).append(m)
        session.flush()

        # F29 history: Jan–Oct declared; November in a per-company state.
        carry = 0
        for period in PERIODS[:11]:
            status = "declarado" if period < F29_PERIOD else nov_status
            draft = compute(
                period=period, rules=rules_for_period(period), ppm_rate_bp=ppm_bp,
                carryover_in=carry,
                movements=[MovementIn(str(m.id), m.kind, m.doc_type, m.net_amount,
                                      m.exempt_amount, m.iva_amount, m.total_amount)
                           for m in by_period.get(period, [])])
            approved = status in ("aprobado", "declarado")
            session.add(F29Return(
                id=uuid.uuid4(), tenant_id=t.id, period=period, status=status,
                rule_version=draft.rule_version, input_hash=draft.input_hash,
                lines=draft.to_json(), total_to_pay=draft.total_to_pay,
                carryover_out=draft.carryover_out,
                approved_by=accountants[acc_idx].id if approved else None,
                approved_at=datetime(int(period[:4]), int(period[5:]), 28, tzinfo=UTC)
                if approved else None,
                filed_folio=f"DEMO-{rng.randint(100000, 999999)}"
                if status == "declarado" else None,
                updated_at=datetime.now(UTC)))
            carry = draft.carryover_out if approved else 0

        # A few uploaded documents waiting for review this month.
        for i, (cat, name) in enumerate([("factura", "factura-proveedor"),
                                         ("cartola", "cartola-noviembre"),
                                         ("boleta", "boleta-gasto")][: rng.randint(1, 3)]):
            data = tiny_pdf(f"{name} {legal}")
            doc_id = uid(f"{legal}-doc-{i}")
            key = f"{t.id}/{doc_id}"
            storage.put(key, data)
            session.add(Document(
                id=doc_id, tenant_id=t.id, filename=f"{name}.pdf",
                content_type="application/pdf", size_bytes=len(data),
                sha256=hashlib.sha256(data).hexdigest(), storage_key=key, category=cat,
                period="2026-12", status="recibido", uploaded_by=u.id))
    session.flush()


def main() -> None:
    engine = create_engine(get_settings().owner_database_url)
    with Session(engine) as session, session.begin():
        if "--reset" in sys.argv:
            reset(session)
        elif session.scalar(select(User).limit(1)) is not None:
            print("La base ya tiene datos. Usa --reset para regenerarlos.")
            return
        seed(session)
    print(f"Datos ficticios cargados ({len(COMPANIES)} empresas, {date.today():%d-%m-%Y}).")


if __name__ == "__main__":
    main()
