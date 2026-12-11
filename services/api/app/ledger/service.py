import uuid
from datetime import date

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.models import Document, Movement
from app.tax.rules import apply_bp, rules_for_period

DOC_TYPES: dict[str, dict] = {
    "factura_venta": {"kind": "income", "label": "Factura de venta", "iva": True},
    "boleta_venta": {"kind": "income", "label": "Boleta de venta", "iva": True},
    "factura_exenta_venta": {"kind": "income", "label": "Factura exenta", "iva": False},
    "nota_credito_emitida": {"kind": "income", "label": "Nota de crédito emitida", "iva": True},
    "factura_compra": {"kind": "expense", "label": "Factura de compra", "iva": True},
    "nota_credito_recibida": {"kind": "expense", "label": "Nota de crédito recibida",
                              "iva": True},
    "boleta_honorarios_recibida": {"kind": "expense", "label": "Boleta de honorarios",
                                   "iva": False},
    "gasto_sin_documento": {"kind": "expense", "label": "Gasto sin documento tributario",
                            "iva": False},
}

CATEGORIES = {
    "ventas": "Ventas", "servicios": "Servicios prestados", "insumos": "Insumos y mercadería",
    "arriendo": "Arriendo", "servicios_basicos": "Servicios básicos",
    "honorarios": "Honorarios", "marketing": "Marketing", "transporte": "Transporte",
    "software": "Software y suscripciones", "otros": "Otros",
}

CREDIT_NOTES = {"nota_credito_emitida", "nota_credito_recibida"}


def amounts_for(doc_type: str, period: str, net: int, exempt: int) -> tuple[int, int, int]:
    """IVA is always derived server-side from the net amount: never trusted from input."""
    rules = rules_for_period(period)
    iva = apply_bp(net, rules.iva_rate_bp) if DOC_TYPES[doc_type]["iva"] else 0
    if not DOC_TYPES[doc_type]["iva"]:
        exempt, net = exempt + net, 0
    return net, exempt, iva


def signed_base(m: Movement) -> int:
    """Amount without IVA, negative for credit notes. Used for the plain-language P&L."""
    base = m.net_amount + m.exempt_amount
    return -base if m.doc_type in CREDIT_NOTES else base


def period_summary(session: Session, tenant_id: uuid.UUID, period: str) -> dict:
    rows = list(session.scalars(
        select(Movement).where(Movement.tenant_id == tenant_id, Movement.period == period)
    ))
    income = sum(signed_base(m) for m in rows if m.kind == "income")
    expense = sum(signed_base(m) for m in rows if m.kind == "expense")
    pending_docs = session.scalar(
        select(func.count()).select_from(Document).where(
            Document.tenant_id == tenant_id, Document.period == period,
            Document.status == "recibido",
        )
    ) or 0
    by_category: dict[str, int] = {}
    for m in rows:
        if m.kind == "expense":
            by_category[m.category] = by_category.get(m.category, 0) + signed_base(m)
    return {
        "period": period,
        "income": income,
        "expense": expense,
        "result": income - expense,
        "movement_count": len(rows),
        "pending_documents": pending_docs,
        "expense_by_category": [
            {"category": k, "label": CATEGORIES.get(k, k), "amount": v}
            for k, v in sorted(by_category.items(), key=lambda kv: -kv[1])
        ],
    }


def last_periods(period: str, n: int) -> list[str]:
    year, month = int(period[:4]), int(period[5:7])
    out = []
    for _ in range(n):
        out.append(f"{year}-{month:02d}")
        month -= 1
        if month == 0:
            year, month = year - 1, 12
    return list(reversed(out))


def period_of(d: date) -> str:
    return f"{d.year}-{d.month:02d}"
