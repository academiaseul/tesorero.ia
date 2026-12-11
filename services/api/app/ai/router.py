from dataclasses import asdict

from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from app.ai.assistant import answer
from app.core.audit import audit
from app.core.context import Ctx, tenant_ctx
from app.workflow.f29_service import validate_period

router = APIRouter(tags=["assistant"])


class ChatIn(BaseModel):
    message: str = Field(min_length=1, max_length=1000)
    period: str


@router.post("/assistant/chat")
def chat(body: ChatIn, ctx: Ctx = Depends(tenant_ctx)) -> dict:
    validate_period(body.period)
    reply = answer(ctx, body.message, body.period)
    if reply.handoff:
        audit(ctx, "assistant.handoff", "assistant", None,
              {"question": body.message[:300], "guard_blocked": reply.guard_blocked})
    return asdict(reply)
