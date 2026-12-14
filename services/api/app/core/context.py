"""Request identity and tenant context.

Layer 1 of tenant isolation: every protected endpoint depends on `get_ctx`, which
authenticates the caller, checks they may act on the requested tenant, and binds that
identity to the DB transaction so PostgreSQL RLS (layer 2) enforces the same rule.
"""

import uuid
from collections.abc import Iterator
from dataclasses import dataclass

import jwt
from fastapi import Depends, Header, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.db import get_engine, set_rls_context
from app.core.security import decode_token
from app.models import FirmAssignment, Membership, User


@dataclass
class Ctx:
    session: Session
    user: User
    kind: str  # client | accountant | admin
    tenant_id: uuid.UUID | None
    tenant_role: str | None  # client_owner | client_member | accountant | None

    @property
    def label(self) -> str:
        return self.user.email

    def require_tenant(self) -> uuid.UUID:
        if self.tenant_id is None:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Falta seleccionar empresa")
        return self.tenant_id


def _bearer(authorization: str | None) -> str:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "No autenticado")
    return authorization.split(" ", 1)[1]


def get_ctx(
    authorization: str | None = Header(default=None),
    x_tenant_id: str | None = Header(default=None),
) -> Iterator[Ctx]:
    try:
        claims = decode_token(_bearer(authorization))
    except jwt.PyJWTError as exc:
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sesión inválida") from exc

    tenant_id: uuid.UUID | None = None
    if x_tenant_id:
        try:
            tenant_id = uuid.UUID(x_tenant_id)
        except ValueError as exc:
            raise HTTPException(status.HTTP_400_BAD_REQUEST, "Empresa inválida") from exc

    with Session(get_engine()) as session, session.begin():
        kind = claims["kind"]
        set_rls_context(session, user_id=claims["sub"], role=kind, tenant_id=None)
        user = session.get(User, uuid.UUID(claims["sub"]))
        if user is None or user.kind != kind:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Sesión inválida")

        tenant_role: str | None = None
        if tenant_id is not None:
            if kind == "client":
                m = session.get(Membership, (user.id, tenant_id))
                tenant_role = m.role if m else None
            elif kind == "accountant":
                a = session.get(FirmAssignment, (user.id, tenant_id))
                tenant_role = "accountant" if a else None
            if tenant_role is None:
                # Same answer whether the tenant exists or not: no enumeration.
                raise HTTPException(status.HTTP_404_NOT_FOUND, "Empresa no encontrada")
            set_rls_context(session, user_id=str(user.id), role=kind, tenant_id=str(tenant_id))

        yield Ctx(session=session, user=user, kind=kind, tenant_id=tenant_id,
                  tenant_role=tenant_role)


def require_kind(*kinds: str):
    def dep(ctx: Ctx = Depends(get_ctx)) -> Ctx:
        if ctx.kind not in kinds:
            raise HTTPException(status.HTTP_403_FORBIDDEN, "Sin permiso para esta acción")
        return ctx

    return dep


def tenant_ctx(ctx: Ctx = Depends(get_ctx)) -> Ctx:
    """Client or assigned accountant acting on one tenant."""
    if ctx.kind not in ("client", "accountant"):
        raise HTTPException(status.HTTP_403_FORBIDDEN, "Sin permiso para esta acción")
    ctx.require_tenant()
    return ctx


def scalar_list(session: Session, stmt) -> list:
    return list(session.scalars(stmt))


__all__ = ["Ctx", "get_ctx", "require_kind", "tenant_ctx", "select", "scalar_list"]
