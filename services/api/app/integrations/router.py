from fastapi import APIRouter, Depends
from pydantic import BaseModel
from sqlalchemy import select

from app.core.audit import audit
from app.core.context import Ctx, require_kind, tenant_ctx
from app.integrations.mock_emisso import MockEmissoAdapter
from app.integrations.ports import AccountingDataProvider
from app.models import Movement, Tenant
from app.workflow.f29_service import validate_period

router = APIRouter(tags=["integrations"])


def get_provider() -> AccountingDataProvider:
    return MockEmissoAdapter()


def sync_period(ctx: Ctx, tenant: Tenant, period: str, provider: AccountingDataProvider) -> int:
    existing = set(ctx.session.execute(
        select(Movement.doc_type, Movement.folio).where(
            Movement.tenant_id == tenant.id, Movement.source == provider.name)
    ).all())
    created = 0
    for d in provider.list_documents(company_rut=tenant.rut, period=period):
        if (d.doc_type, d.folio) in existing:
            continue
        ctx.session.add(Movement(
            tenant_id=tenant.id, kind=d.kind, doc_type=d.doc_type, folio=d.folio,
            counterparty_name=d.counterparty_name, counterparty_rut=d.counterparty_rut,
            description="", category=d.category, issue_date=d.issue_date, period=period,
            net_amount=d.net_amount, exempt_amount=d.exempt_amount, iva_amount=d.iva_amount,
            total_amount=d.total_amount, source=provider.name,
        ))
        created += 1
    return created


class SyncIn(BaseModel):
    period: str


@router.post("/integrations/sync")
def sync(body: SyncIn, ctx: Ctx = Depends(tenant_ctx)) -> dict:
    validate_period(body.period)
    provider = get_provider()
    tenant = ctx.session.get(Tenant, ctx.tenant_id)
    created = sync_period(ctx, tenant, body.period, provider)
    audit(ctx, "integration.synced", "integration", provider.name,
          {"period": body.period, "created": created})
    return {"provider": provider.name, "mock": provider.is_mock, "created": created}


@router.get("/admin/integrations")
def status(ctx: Ctx = Depends(require_kind("admin"))) -> list[dict]:
    return [
        get_provider().health(),
        {"provider": "sii", "status": "no_conectado", "mode": "pendiente",
         "detail": "Sin conexión. Requiere contrato y validación antes de implementar."},
        {"provider": "bancos", "status": "no_conectado", "mode": "pendiente",
         "detail": "Cartolas solo por carga manual de documentos."},
        {"provider": "previred", "status": "no_conectado", "mode": "pendiente",
         "detail": "Fuera del alcance del MVP."},
    ]
