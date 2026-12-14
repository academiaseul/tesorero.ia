import uuid
from datetime import date

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel, Field, field_validator
from sqlalchemy import select

from app.core.audit import audit
from app.core.context import Ctx, tenant_ctx
from app.ledger.service import (
    CATEGORIES,
    DOC_TYPES,
    amounts_for,
    last_periods,
    period_of,
    period_summary,
)
from app.models import F29Return, Movement
from app.rut import is_valid, normalize
from app.workflow.f29_service import validate_period

router = APIRouter(tags=["ledger"])


def movement_out(m: Movement) -> dict:
    return {
        "id": str(m.id), "kind": m.kind, "doc_type": m.doc_type,
        "doc_type_label": DOC_TYPES.get(m.doc_type, {}).get("label", m.doc_type),
        "folio": m.folio, "counterparty_name": m.counterparty_name,
        "counterparty_rut": m.counterparty_rut, "description": m.description,
        "category": m.category, "category_label": CATEGORIES.get(m.category, m.category),
        "issue_date": m.issue_date.isoformat(), "period": m.period,
        "net_amount": m.net_amount, "exempt_amount": m.exempt_amount,
        "iva_amount": m.iva_amount, "total_amount": m.total_amount, "source": m.source,
    }


@router.get("/catalog")
def catalog() -> dict:
    return {
        "doc_types": [{"value": k, **v} for k, v in DOC_TYPES.items()],
        "categories": [{"value": k, "label": v} for k, v in CATEGORIES.items()],
    }


@router.get("/movements")
def list_movements(
    period: str = Query(...), kind: str | None = None, ctx: Ctx = Depends(tenant_ctx)
) -> list[dict]:
    validate_period(period)
    stmt = select(Movement).where(Movement.tenant_id == ctx.tenant_id, Movement.period == period)
    if kind in ("income", "expense"):
        stmt = stmt.where(Movement.kind == kind)
    return [movement_out(m) for m in ctx.session.scalars(
        stmt.order_by(Movement.issue_date.desc(), Movement.created_at.desc()))]


class MovementIn(BaseModel):
    doc_type: str
    folio: str | None = Field(default=None, max_length=30)
    counterparty_name: str = Field(min_length=2, max_length=200)
    counterparty_rut: str | None = None
    description: str = Field(default="", max_length=300)
    category: str
    issue_date: date
    net_amount: int = Field(ge=0, le=10_000_000_000)
    exempt_amount: int = Field(default=0, ge=0, le=10_000_000_000)

    @field_validator("doc_type")
    @classmethod
    def _doc_type(cls, v: str) -> str:
        if v not in DOC_TYPES:
            raise ValueError("Tipo de documento no soportado")
        return v

    @field_validator("category")
    @classmethod
    def _category(cls, v: str) -> str:
        if v not in CATEGORIES:
            raise ValueError("Categoría no soportada")
        return v

    @field_validator("counterparty_rut")
    @classmethod
    def _rut(cls, v: str | None) -> str | None:
        if v in (None, ""):
            return None
        if not is_valid(v):
            raise ValueError("RUT inválido")
        return normalize(v)


def _ensure_period_open(ctx: Ctx, period: str) -> None:
    f29 = ctx.session.scalar(select(F29Return).where(
        F29Return.tenant_id == ctx.tenant_id, F29Return.period == period))
    if f29 and f29.status != "borrador":
        raise HTTPException(status.HTTP_409_CONFLICT,
                            "El período ya está en revisión o cerrado; pide al contador "
                            "que lo devuelva para hacer cambios.")


@router.post("/movements", status_code=201)
def create_movement(body: MovementIn, ctx: Ctx = Depends(tenant_ctx)) -> dict:
    period = period_of(body.issue_date)
    _ensure_period_open(ctx, period)
    if body.net_amount + body.exempt_amount <= 0:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "El monto debe ser mayor a 0")
    try:
        net, exempt, iva = amounts_for(body.doc_type, period, body.net_amount, body.exempt_amount)
    except LookupError as exc:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, str(exc)) from exc
    m = Movement(
        tenant_id=ctx.tenant_id, kind=DOC_TYPES[body.doc_type]["kind"], doc_type=body.doc_type,
        folio=body.folio, counterparty_name=body.counterparty_name,
        counterparty_rut=body.counterparty_rut, description=body.description,
        category=body.category, issue_date=body.issue_date, period=period,
        net_amount=net, exempt_amount=exempt, iva_amount=iva, total_amount=net + exempt + iva,
        source="manual",
    )
    ctx.session.add(m)
    ctx.session.flush()
    audit(ctx, "movement.created", "movement", m.id, {"total": m.total_amount,
                                                      "doc_type": m.doc_type})
    return movement_out(m)


@router.delete("/movements/{movement_id}", status_code=204)
def delete_movement(movement_id: uuid.UUID, ctx: Ctx = Depends(tenant_ctx)) -> None:
    m = ctx.session.get(Movement, movement_id)
    if m is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Movimiento no encontrado")
    if m.source != "manual":
        raise HTTPException(status.HTTP_409_CONFLICT,
                            "Los documentos sincronizados no se eliminan; pide una corrección "
                            "a tu contador.")
    _ensure_period_open(ctx, m.period)
    audit(ctx, "movement.deleted", "movement", m.id, {"total": m.total_amount})
    ctx.session.delete(m)


@router.get("/summary")
def summary(period: str = Query(...), months: int = Query(6, ge=1, le=12),
            ctx: Ctx = Depends(tenant_ctx)) -> dict:
    validate_period(period)
    current = period_summary(ctx.session, ctx.tenant_id, period)
    series = []
    for p in last_periods(period, months):
        s = period_summary(ctx.session, ctx.tenant_id, p)
        series.append({"period": p, "income": s["income"], "expense": s["expense"]})
    return {**current, "series": series}
