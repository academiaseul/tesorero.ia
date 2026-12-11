import uuid
from typing import Any

from app.core.context import Ctx
from app.models import AuditLog


def audit(
    ctx: Ctx,
    action: str,
    entity: str,
    entity_id: str | uuid.UUID | None = None,
    data: dict[str, Any] | None = None,
    tenant_id: uuid.UUID | None = None,
) -> None:
    ctx.session.add(
        AuditLog(
            tenant_id=tenant_id or ctx.tenant_id,
            actor_id=ctx.user.id,
            actor_label=ctx.label,
            action=action,
            entity=entity,
            entity_id=str(entity_id) if entity_id is not None else None,
            data=data or {},
        )
    )
