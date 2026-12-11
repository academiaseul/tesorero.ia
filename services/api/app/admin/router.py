import uuid

from fastapi import APIRouter, Depends, HTTPException, Query, status
from pydantic import BaseModel
from sqlalchemy import func, select

from app.core.audit import audit
from app.core.config import get_settings
from app.core.context import Ctx, require_kind
from app.identity.router import tenant_out, user_out
from app.ledger.service import period_summary
from app.models import AuditLog, Document, F29Return, FirmAssignment, Membership, Tenant, User
from app.workflow.f29_service import previous_period

router = APIRouter(tags=["portals"])


def f29_period() -> str:
    today = get_settings().demo_today
    return previous_period(today[:7])


# ------------------------------------------------------------------ accountant portal

def _light(status_: str | None, pending_docs: int) -> str:
    if status_ in ("aprobado", "declarado"):
        return "verde"
    if status_ == "en_revision" or pending_docs > 0:
        return "amarillo"
    return "rojo"


@router.get("/contador/cartera")
def cartera(ctx: Ctx = Depends(require_kind("accountant"))) -> dict:
    """All tenants assigned to this accountant. RLS scopes the query; the join is UX."""
    period = f29_period()
    s = ctx.session
    tenants = s.scalars(select(Tenant).join(
        FirmAssignment, FirmAssignment.tenant_id == Tenant.id).where(
        FirmAssignment.user_id == ctx.user.id).order_by(Tenant.legal_name)).all()
    out = []
    for t in tenants:
        f29 = s.scalar(select(F29Return).where(F29Return.tenant_id == t.id,
                                               F29Return.period == period))
        pending = s.scalar(select(func.count()).select_from(Document).where(
            Document.tenant_id == t.id, Document.status == "recibido")) or 0
        summary = period_summary(s, t.id, period)
        out.append({
            **tenant_out(t, "accountant"),
            "f29_status": f29.status if f29 else None,
            "f29_total": f29.total_to_pay if f29 else None,
            "pending_documents": pending,
            "income": summary["income"],
            "light": _light(f29.status if f29 else None, pending),
        })
    return {"period": period, "tenants": out}


@router.get("/contador/cola")
def review_queue(ctx: Ctx = Depends(require_kind("accountant"))) -> list[dict]:
    rows = ctx.session.execute(select(F29Return, Tenant).join(
        Tenant, Tenant.id == F29Return.tenant_id).where(
        F29Return.status == "en_revision").order_by(F29Return.updated_at)).all()
    return [{"tenant": tenant_out(t, "accountant"), "period": f.period,
             "total_to_pay": f.total_to_pay, "updated_at": f.updated_at.isoformat()}
            for f, t in rows]


# ------------------------------------------------------------------ admin portal

@router.get("/admin/tenants")
def admin_tenants(ctx: Ctx = Depends(require_kind("admin"))) -> list[dict]:
    s = ctx.session
    out = []
    for t in s.scalars(select(Tenant).order_by(Tenant.created_at)):
        accountants = s.scalars(select(User).join(
            FirmAssignment, FirmAssignment.user_id == User.id).where(
            FirmAssignment.tenant_id == t.id)).all()
        members = s.scalar(select(func.count()).select_from(Membership).where(
            Membership.tenant_id == t.id))
        out.append({**tenant_out(t), "created_at": t.created_at.isoformat(),
                    "members": members, "accountants": [user_out(a) for a in accountants]})
    return out


@router.get("/admin/users")
def admin_users(ctx: Ctx = Depends(require_kind("admin"))) -> list[dict]:
    return [user_out(u) for u in ctx.session.scalars(
        select(User).order_by(User.kind, User.full_name))]


@router.get("/admin/audit")
def admin_audit(limit: int = Query(100, ge=1, le=500),
                ctx: Ctx = Depends(require_kind("admin"))) -> list[dict]:
    rows = ctx.session.scalars(select(AuditLog).order_by(AuditLog.created_at.desc()).limit(limit))
    names = {t.id: t.legal_name for t in ctx.session.scalars(select(Tenant))}
    return [{"id": str(a.id), "tenant": names.get(a.tenant_id), "actor": a.actor_label,
             "action": a.action, "entity": a.entity, "entity_id": a.entity_id, "data": a.data,
             "created_at": a.created_at.isoformat()} for a in rows]


class AssignIn(BaseModel):
    tenant_id: uuid.UUID
    accountant_id: uuid.UUID


@router.post("/admin/assignments", status_code=201)
def assign(body: AssignIn, ctx: Ctx = Depends(require_kind("admin"))) -> dict:
    accountant = ctx.session.get(User, body.accountant_id)
    if accountant is None or accountant.kind != "accountant" or accountant.firm_id is None:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT, "Contador inválido")
    if ctx.session.get(Tenant, body.tenant_id) is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Empresa no encontrada")
    if ctx.session.get(FirmAssignment, (body.accountant_id, body.tenant_id)) is None:
        ctx.session.add(FirmAssignment(user_id=body.accountant_id, tenant_id=body.tenant_id,
                                       firm_id=accountant.firm_id))
        audit(ctx, "assignment.created", "tenant", body.tenant_id,
              {"accountant": accountant.email}, tenant_id=body.tenant_id)
    return {"ok": True}
