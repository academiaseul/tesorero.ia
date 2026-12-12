import unicodedata
import uuid

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    ValidationInfo,
    field_validator,
    model_validator,
)
from sqlalchemy import select, text
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.audit import audit
from app.core.config import get_settings
from app.core.context import Ctx, get_ctx
from app.core.db import anonymous_session, set_rls_context
from app.core.security import issue_token
from app.models import FirmAssignment, Membership, Tenant, User
from app.phone import PHONE_ERROR, format_mobile, normalize_mobile
from app.rut import format_rut, is_valid, normalize

router = APIRouter(tags=["identity"])


def tenant_out(t: Tenant, role: str | None = None) -> dict:
    return {"id": str(t.id), "legal_name": t.legal_name, "rut": format_rut(t.rut),
            "giro": t.giro, "plan": t.plan, "regimen": t.regimen, "role": role,
            "ppm_rate_bp": t.ppm_rate_bp, "is_synthetic": t.is_synthetic,
            "address": t.address, "comuna": t.comuna, "city": t.city,
            "phone": format_mobile(t.phone)}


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


# Required contact fields: (Spanish label, min length, max length) after trimming.
CONTACT_FIELDS = {
    "address": ("la dirección", 3, 200),
    "comuna": ("la comuna", 2, 80),
    "city": ("la ciudad", 2, 80),
}
# Other free-text fields, labelled for the "invalid characters" error.
TEXT_FIELDS = {"legal_name": "La razón social", "giro": "El giro", "full_name": "El nombre"}


def _has_invalid_chars(value: str) -> bool:
    # PostgreSQL text cannot store NUL (the insert would fail with a 500), and other
    # control characters have no place in names or addresses sent to the SII.
    return any(unicodedata.category(ch) == "Cc" for ch in value)


class RegisterIn(BaseModel):
    legal_name: str = Field(min_length=3, max_length=200)
    rut: str
    giro: str = Field(min_length=3, max_length=200)
    plan: str
    email: EmailStr
    full_name: str = Field(min_length=3, max_length=200)
    accept_synthetic: bool
    address: str
    comuna: str
    city: str
    phone: str | None = None  # optional Chilean mobile, stored as "+569XXXXXXXX"

    @model_validator(mode="before")
    @classmethod
    def _missing_contact_is_blank(cls, data: object) -> object:
        # A missing key goes through the Spanish "Ingresa ..." check below instead of
        # pydantic's generic "Field required".
        if isinstance(data, dict):
            return {**dict.fromkeys(CONTACT_FIELDS), **data}
        return data

    @field_validator(*CONTACT_FIELDS, mode="before")
    @classmethod
    def _contact_text(cls, v: object, info: ValidationInfo) -> str:
        label, min_len, max_len = CONTACT_FIELDS[info.field_name]
        if v is None or (isinstance(v, str) and not v.strip()):
            raise ValueError(f"Ingresa {label}")
        if not isinstance(v, str):
            raise ValueError(f"Revisa {label}")
        # Trim, and turn tabs/line breaks/repeated spaces inside into a single space.
        value = " ".join(v.split())
        if _has_invalid_chars(value):
            raise ValueError(f"{label.capitalize()} tiene caracteres no válidos")
        if len(value) < min_len:
            raise ValueError(f"{label.capitalize()} debe tener al menos {min_len} caracteres")
        if len(value) > max_len:
            raise ValueError(f"{label.capitalize()} no puede superar {max_len} caracteres")
        return value

    @field_validator("phone", mode="before")
    @classmethod
    def _phone(cls, v: object) -> str | None:
        if v is None:
            return None
        if not isinstance(v, str):
            raise ValueError(PHONE_ERROR)
        return normalize_mobile(v)

    @field_validator(*TEXT_FIELDS)
    @classmethod
    def _plain_text(cls, v: str, info: ValidationInfo) -> str:
        if _has_invalid_chars(v):
            raise ValueError(f"{TEXT_FIELDS[info.field_name]} tiene caracteres no válidos")
        return v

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
                text(
                    "select app_register_company("
                    "p_tenant_id => :tenant_id, p_user_id => :user_id, "
                    "p_legal_name => :legal_name, p_rut => :rut, p_giro => :giro, "
                    "p_plan => :plan, p_email => :email, p_full_name => :full_name, "
                    "p_address => :address, p_comuna => :comuna, p_city => :city, "
                    "p_phone => :phone)"
                ),
                {"tenant_id": tenant_id, "user_id": user_id, "legal_name": body.legal_name,
                 "rut": body.rut, "giro": body.giro, "plan": body.plan, "email": body.email,
                 "full_name": body.full_name, "address": body.address, "comuna": body.comuna,
                 "city": body.city, "phone": body.phone},
            )
    except IntegrityError as exc:
        raise HTTPException(status.HTTP_409_CONFLICT,
                            "Ya existe una cuenta con ese RUT o correo") from exc
    return {"tenant_id": str(tenant_id),
            "token": issue_token(user_id=str(user_id), kind="client")}


__all__ = ["router", "audit"]
