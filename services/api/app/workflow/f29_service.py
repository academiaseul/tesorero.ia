"""Monthly F29 workflow: borrador → en_revision → aprobado → declarado.

There is intentionally no function here (or anywhere) that talks to the SII. "declarado"
only records that a human filed the return elsewhere and the folio they got.
"""

import uuid
from datetime import UTC, datetime

from fastapi import HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.audit import audit
from app.core.context import Ctx
from app.models import F29Return, Movement, Tenant
from app.tax.f29 import F29Draft, MovementIn, compute
from app.tax.rules import rules_for_period

TRANSITIONS = {
    "submit": ("borrador", "en_revision"),
    "approve": ("en_revision", "aprobado"),
    "return": ("en_revision", "borrador"),
    "mark_filed": ("aprobado", "declarado"),
}


def previous_period(period: str) -> str:
    year, month = int(period[:4]), int(period[5:7])
    return f"{year - 1}-12" if month == 1 else f"{year}-{month - 1:02d}"


def validate_period(period: str) -> str:
    try:
        datetime.strptime(period, "%Y-%m")
    except ValueError as exc:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Período inválido (AAAA-MM)") from exc
    return period


def carryover_in(session: Session, tenant_id: uuid.UUID, period: str) -> int:
    prev = session.scalar(
        select(F29Return).where(
            F29Return.tenant_id == tenant_id, F29Return.period == previous_period(period)
        )
    )
    return prev.carryover_out if prev and prev.status in ("aprobado", "declarado") else 0


def calculate(session: Session, tenant_id: uuid.UUID, period: str) -> F29Draft:
    tenant = session.get(Tenant, tenant_id)
    if tenant is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Empresa no encontrada")
    rows = session.scalars(
        select(Movement).where(Movement.tenant_id == tenant_id, Movement.period == period)
    )
    movements = [
        MovementIn(str(m.id), m.kind, m.doc_type, m.net_amount, m.exempt_amount,
                   m.iva_amount, m.total_amount)
        for m in rows
    ]
    try:
        rules = rules_for_period(period)
    except LookupError as exc:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, str(exc)) from exc
    return compute(
        period=period,
        rules=rules,
        ppm_rate_bp=tenant.ppm_rate_bp,
        carryover_in=carryover_in(session, tenant_id, period),
        movements=movements,
    )


def get_or_prepare(ctx: Ctx, period: str) -> tuple[F29Return, F29Draft]:
    """Return the stored F29 for the period, (re)computing it while it is still a draft."""
    tenant_id = ctx.require_tenant()
    draft = calculate(ctx.session, tenant_id, period)
    record = ctx.session.scalar(
        select(F29Return).where(F29Return.tenant_id == tenant_id, F29Return.period == period)
    )
    if record is None:
        record = F29Return(
            tenant_id=tenant_id, period=period, status="borrador",
            rule_version=draft.rule_version, input_hash=draft.input_hash,
            lines=draft.to_json(), total_to_pay=draft.total_to_pay,
            carryover_out=draft.carryover_out,
        )
        ctx.session.add(record)
        ctx.session.flush()
        audit(ctx, "f29.prepared", "f29", record.id, {"period": period,
                                                      "total": draft.total_to_pay})
    elif record.status == "borrador" and record.input_hash != draft.input_hash:
        record.rule_version = draft.rule_version
        record.input_hash = draft.input_hash
        record.lines = draft.to_json()
        record.total_to_pay = draft.total_to_pay
        record.carryover_out = draft.carryover_out
        record.updated_at = datetime.now(UTC)
        audit(ctx, "f29.recalculated", "f29", record.id, {"period": period,
                                                          "total": draft.total_to_pay})
    return record, draft


def transition(ctx: Ctx, period: str, action: str, *, comment: str | None = None,
               folio: str | None = None) -> F29Return:
    if action not in TRANSITIONS:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Acción desconocida")
    record, draft = get_or_prepare(ctx, period)
    source, target = TRANSITIONS[action]

    if action == "submit":
        if ctx.tenant_role not in ("client_owner", "accountant"):
            raise HTTPException(status.HTTP_403_FORBIDDEN,
                                "Solo el titular o el contador pueden enviar a revisión")
    elif ctx.tenant_role != "accountant":
        # Approving, returning and recording a filing are professional acts.
        raise HTTPException(status.HTTP_403_FORBIDDEN,
                            "Solo el contador asignado puede realizar esta acción")

    if record.status != source:
        raise HTTPException(status.HTTP_409_CONFLICT,
                            f"El F29 está en estado '{record.status}', no '{source}'")

    if action == "approve":
        if draft.input_hash != record.input_hash:
            raise HTTPException(status.HTTP_409_CONFLICT,
                                "Los datos cambiaron desde que se preparó el borrador. "
                                "Devuélvelo para recalcular.")
        record.approved_by = ctx.user.id
        record.approved_at = datetime.now(UTC)
        record.reviewer_comment = comment
    elif action == "return":
        if not comment or not comment.strip():
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT,
                                "Indica al cliente qué debe revisar")
        record.reviewer_comment = comment.strip()
    elif action == "mark_filed":
        if not folio or not folio.strip():
            raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT,
                                "Registra el folio entregado por el SII")
        record.filed_folio = folio.strip()

    record.status = target
    record.updated_at = datetime.now(UTC)
    audit(ctx, f"f29.{action}", "f29", record.id, {
        "period": period, "from": source, "to": target, "input_hash": record.input_hash,
        "rule_version": record.rule_version, "total": record.total_to_pay,
        "comment": comment, "folio": folio,
    })
    return record


def serialize(record: F29Return, draft: F29Draft | None = None) -> dict:
    return {
        "id": str(record.id),
        "period": record.period,
        "status": record.status,
        "rule_version": record.rule_version,
        "input_hash": record.input_hash,
        "lines": record.lines["lines"],
        "validated_rules": record.lines.get("validated_rules", False),
        "total_to_pay": record.total_to_pay,
        "carryover_out": record.carryover_out,
        "reviewer_comment": record.reviewer_comment,
        "approved_by": str(record.approved_by) if record.approved_by else None,
        "approved_at": record.approved_at.isoformat() if record.approved_at else None,
        "filed_folio": record.filed_folio,
        "updated_at": record.updated_at.isoformat(),
        "is_stale": bool(draft and draft.input_hash != record.input_hash),
    }
