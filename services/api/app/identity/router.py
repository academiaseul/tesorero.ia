import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, EmailStr, Field, field_validator
from sqlalchemy import select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.audit import audit
from app.core.config import get_settings
from app.core.context import Ctx, get_ctx
from app.core.db import anonymous_session, set_rls_context
from app.core.security import issue_token
from app.models import FirmAssignment, Membership, Tenant, User
from app.rut import format_rut, is_valid, normalize

router = APIRouter(tags=["identity"])


def tenant_out(t: Tenant, role: str | None = None) -> dict:
    return {"id": str(t.id), "legal_name": t.legal_name, "rut": format_rut(t.rut),
            "giro": t.giro, "plan": t.plan, "regimen": t.regimen, "role": role,
            "ppm_rate_bp": t.ppm_rate_bp, "is_synthetic": t.is_synthetic}


def user_out(u: User) -> dict:
    return {"id": str(u.id), "email": u.email, "full_name": u.full_name, "kind": u.kind,
            "is_lead": u.is_lead}


def _require_demo() -> None:
    if not get_settings().demo_mode:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "No disponible")


@router.get("/auth/demo-users")
def demo_users(session: Session = Depends(anonymous_session)) -> list[dict]:
    """Demo-only persona picker. Never enabled outside DEMO_MODE."""
    _require_demo()
    users = session.scalars(select(User).order_by(User.kind, User.full_name)).all()
    return [user_out(u) for u in users]


class DemoLoginIn(BaseModel):
    email: EmailStr


@router.post("/auth/demo-login")
def demo_login(body: DemoLoginIn, session: Session = Depends(anonymous_session)) -> dict:
    _require_demo()
    user = session.scalar(select(User).where(User.email == body.email.lower()))
    if user is None:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Usuario demo no encontrado")
    set_rls_context(session, user_id=str(user.id), role=user.kind, tenant_id=None)
    from app.models import AuditLog
    session.add(AuditLog(actor_id=user.id, actor_label=user.email, action="auth.demo_login",
                         entity="user", entity_id=str(user.id), data={}))
    return {"token": issue_token(user_id=str(user.id), kind=user.kind), "user": user_out(user)}


@router.get("/me")
def me(ctx: Ctx = Depends(get_ctx)) -> dict:
    s = ctx.session
    tenants: list[dict] = []
    if ctx.kind == "client":
        rows = s.execute(select(Tenant, Membership.role).join(
            Membership, Membership.tenant_id == Tenant.id).where(
            Membership.user_id == ctx.user.id).order_by(Tenant.legal_name))
        tenants = [tenant_out(t, role) for t, role in rows]
    elif ctx.kind == "accountant":
        rows = s.scalars(select(Tenant).join(
            FirmAssignment, FirmAssignment.tenant_id == Tenant.id).where(
            FirmAssignment.user_id == ctx.user.id).order_by(Tenant.legal_name))
        tenants = [tenant_out(t, "accountant") for t in rows]
    return {"user": user_out(ctx.user), "tenants": tenants,
            "demo_mode": get_settings().demo_mode, "today": get_settings().demo_today}


@router.get("/tenant")
def current_tenant(ctx: Ctx = Depends(get_ctx)) -> dict:
    tenant_id = ctx.require_tenant()
    t = ctx.session.get(Tenant, tenant_id)
    a = ctx.session.scalar(select(FirmAssignment).where(FirmAssignment.tenant_id == tenant_id))
    accountant = ctx.session.get(User, a.user_id) if a else None
    return {**tenant_out(t, ctx.tenant_role),
            "accountant": user_out(accountant) if accountant else None}


class RegisterIn(BaseModel):
    legal_name: str = Field(min_length=3, max_length=200)
    rut: str
    giro: str = Field(min_length=3, max_length=200)
    plan: str
    email: EmailStr
    full_name: str = Field(min_length=3, max_length=200)
    accept_synthetic: bool

    @field_validator("rut")
    @classmethod
    def _rut(cls, v: str) -> str:
        if not is_valid(v):
            raise ValueError("RUT inválido")
        return normalize(v)

    @field_validator("plan")
    @classmethod
    def _plan(cls, v: str) -> str:
        if v not in ("esencial", "pyme", "pyme_plus"):
            raise ValueError("Plan inválido")
        return v


@router.post("/public/register", status_code=201)
def register(body: RegisterIn, session: Session = Depends(anonymous_session)) -> dict:
    """Demo self-registration. Never asks for SII or bank credentials."""
    _require_demo()
    if not body.accept_synthetic:
        raise HTTPException(status.HTTP_422_UNPROCESSABLE_CONTENT,
                            "Debes aceptar que el demo usa solo datos ficticios")
    tenant_id, user_id = uuid.uuid4(), uuid.uuid4()
    try:
        with session.begin_nested():
            session.execute(
                text("select app_register_company(:t, :u, :n, :r, :g, :p, :e, :f)"),
                {"t": tenant_id, "u": user_id, "n": body.legal_name, "r": body.rut,
                 "g": body.giro, "p": body.plan, "e": body.email, "f": body.full_name},
            )
    except IntegrityError as exc:
        raise HTTPException(status.HTTP_409_CONFLICT,
                            "Ya existe una cuenta con ese RUT o correo") from exc
    return {"tenant_id": str(tenant_id),
            "token": issue_token(user_id=str(user_id), kind="client")}


__all__ = ["router", "audit"]
