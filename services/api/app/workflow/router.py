from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.core.context import Ctx, tenant_ctx
from app.workflow.f29_service import get_or_prepare, serialize, transition, validate_period

router = APIRouter(tags=["f29"])


@router.get("/f29/{period}")
def get_f29(period: str, ctx: Ctx = Depends(tenant_ctx)) -> dict:
    validate_period(period)
    record, draft = get_or_prepare(ctx, period)
    return serialize(record, draft)


class TransitionIn(BaseModel):
    action: str
    comment: str | None = Field(default=None, max_length=2000)
    folio: str | None = Field(default=None, max_length=40)


@router.post("/f29/{period}/transition")
def post_transition(period: str, body: TransitionIn, ctx: Ctx = Depends(tenant_ctx)) -> dict:
    validate_period(period)
    record = transition(ctx, period, body.action, comment=body.comment, folio=body.folio)
    return serialize(record)
