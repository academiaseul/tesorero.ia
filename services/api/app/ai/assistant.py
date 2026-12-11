"""AI accounting assistant.

Design rules (see docs/ARCHITECTURE.md §6):
- Numbers come only from engine tools called in this turn. The LLM never computes.
- An output guard rejects any reply containing a figure that no tool returned.
- Substantive tax advice is handed off to the assigned FyR accountant.

Sprint 0 uses `ScriptedLLM`: a deterministic intent router + templates behind the same
`LLM` port a real model will implement later.
"""

import re
import unicodedata
from dataclasses import dataclass, field
from typing import Protocol

from sqlalchemy import select

from app.core.context import Ctx
from app.ledger.service import period_summary
from app.models import Document, FirmAssignment, User
from app.workflow.f29_service import get_or_prepare, previous_period

# ---------------------------------------------------------------- tools (deterministic)


def tool_period_summary(ctx: Ctx, period: str) -> dict:
    return period_summary(ctx.session, ctx.require_tenant(), period)


def tool_f29_draft(ctx: Ctx, period: str) -> dict:
    record, _ = get_or_prepare(ctx, period)
    lines = {line["code"]: line["amount"] for line in record.lines["lines"]}
    return {"period": period, "status": record.status, "total_to_pay": record.total_to_pay,
            "iva_due": lines["089"], "ppm": lines["062"], "retention": lines["151"],
            "debits": lines["538"], "credits": lines["537"]}


def tool_pending_documents(ctx: Ctx, period: str) -> dict:
    docs = list(ctx.session.scalars(select(Document).where(
        Document.tenant_id == ctx.require_tenant(), Document.status == "recibido")))
    return {"count": len(docs), "files": [d.filename for d in docs[:5]]}


def tool_my_accountant(ctx: Ctx, period: str) -> dict:
    a = ctx.session.scalar(select(FirmAssignment).where(
        FirmAssignment.tenant_id == ctx.require_tenant()))
    user = ctx.session.get(User, a.user_id) if a else None
    return {"name": user.full_name if user else None}


TOOLS = {
    "period_summary": tool_period_summary,
    "f29_draft": tool_f29_draft,
    "pending_documents": tool_pending_documents,
    "my_accountant": tool_my_accountant,
}

# ---------------------------------------------------------------- LLM port


@dataclass
class Plan:
    tools: list[str]
    template: str  # name of reply template, or "handoff"


class LLM(Protocol):
    def plan(self, message: str) -> Plan: ...
    def write(self, template: str, results: dict[str, dict], period_label: str) -> str: ...


def _norm(text: str) -> str:
    return unicodedata.normalize("NFKD", text.lower()).encode("ascii", "ignore").decode()


ADVICE = re.compile(r"\b(deberia|conviene|me recomiendas|recomendacion|evadir|eludir|"
                    r"ahorrar impuesto|pagar menos|rectific|multa|fiscaliz|citacion|"
                    r"termino de giro|f22|renta anual)\b")


def clp(n: int) -> str:
    return "$" + f"{n:,}".replace(",", ".")


class ScriptedLLM:
    """Deterministic stand-in for a real model. Same interface, no network."""

    def plan(self, message: str) -> Plan:
        m = _norm(message)
        if ADVICE.search(m):
            return Plan([], "handoff")
        if re.search(r"\b(iva|f29|impuesto|pagar|pago|ppm|retencion)", m):
            return Plan(["f29_draft"], "f29")
        if re.search(r"\b(document|falta|pendiente|subir|factura)", m):
            return Plan(["pending_documents"], "documents")
        if re.search(r"\b(vend|ingres|gast|gane|ganancia|resultado|utilidad|mes)", m):
            return Plan(["period_summary"], "summary")
        if re.search(r"\b(contador|hablar|ayuda|persona)", m):
            return Plan(["my_accountant"], "accountant")
        if re.search(r"\b(hola|buenas|buenos)", m):
            return Plan([], "greeting")
        return Plan([], "handoff")

    def write(self, template: str, r: dict[str, dict], period_label: str) -> str:
        if template == "f29":
            f = r["f29_draft"]
            status = {"borrador": "en borrador", "en_revision": "en revisión por tu contador",
                      "aprobado": "aprobado por tu contador", "declarado": "declarado"}[f["status"]]
            return (f"Para {period_label}, tu F29 está {status}. El total estimado a pagar es "
                    f"{clp(f['total_to_pay'])}: IVA {clp(f['iva_due'])}, PPM {clp(f['ppm'])} y "
                    f"retenciones {clp(f['retention'])}. Tu IVA débito es "
                    f"{clp(f['debits'])} y tu crédito {clp(f['credits'])}."
                    + ("" if f["status"] in ("aprobado", "declarado") else
                       " Este cálculo es un borrador hasta que tu contador lo apruebe."))
        if template == "summary":
            s = r["period_summary"]
            return (f"En {period_label} registras ingresos por {clp(s['income'])} y gastos por "
                    f"{clp(s['expense'])}, sin IVA. Tu resultado simple es "
                    f"{clp(s['result'])} antes de impuestos.")
        if template == "documents":
            d = r["pending_documents"]
            if d["count"] == 0:
                return "No tienes documentos pendientes de revisión. ¡Todo al día!"
            return (f"Tienes {d['count']} documento(s) esperando revisión de tu contador. "
                    "Puedes subir más desde la sección Documentos.")
        if template == "accountant":
            name = r["my_accountant"]["name"] or "tu equipo FyR"
            return (f"Tu contador asignado es {name}. Puedes escribirle desde "
                    "\"Mi contador\" y verá el contexto de tu consulta.")
        if template == "greeting":
            return ("¡Hola! Puedo contarte cuánto vendiste o gastaste, cuánto IVA estimas pagar "
                    "este mes o qué documentos faltan. Lo que requiera criterio profesional se "
                    "lo paso a tu contador.")
        return HANDOFF_TEXT


HANDOFF_TEXT = ("Esa consulta necesita el criterio de un profesional. Se la derivé a tu contador "
                "de FyR con el contexto de esta conversación; te responderá por \"Mi contador\".")

# ---------------------------------------------------------------- guard

NUMBER = re.compile(r"\d{1,3}(?:\.\d{3})+|\d+")


def allowed_numbers(results: dict[str, dict], period: str) -> set[int]:
    allowed: set[int] = set()

    def walk(value) -> None:
        if isinstance(value, bool):
            return
        if isinstance(value, int):
            allowed.add(abs(value))
        elif isinstance(value, dict):
            for v in value.values():
                walk(v)
        elif isinstance(value, list):
            for v in value:
                walk(v)

    walk(results)
    allowed.update({int(period[:4]), int(period[5:7]), 29, 22})  # period + form names
    return allowed


def guard(reply: str, results: dict[str, dict], period: str) -> bool:
    allowed = allowed_numbers(results, period)
    for token in NUMBER.findall(reply):
        if int(token.replace(".", "")) not in allowed:
            return False
    return True


# ---------------------------------------------------------------- orchestration

MONTHS = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
          "septiembre", "octubre", "noviembre", "diciembre"]


def period_label(period: str) -> str:
    return f"{MONTHS[int(period[5:7]) - 1]} {period[:4]}"


@dataclass
class Reply:
    text: str
    handoff: bool
    tools_used: list[str] = field(default_factory=list)
    period: str = ""
    guard_blocked: bool = False


def answer(ctx: Ctx, message: str, period: str, llm: LLM | None = None) -> Reply:
    llm = llm or ScriptedLLM()
    plan = llm.plan(message)
    if plan.template == "handoff":
        return Reply(HANDOFF_TEXT, handoff=True, period=period)
    # Tax questions refer to the last closed month; activity questions to the current one.
    tool_period = previous_period(period) if "f29_draft" in plan.tools else period
    results = {name: TOOLS[name](ctx, tool_period) for name in plan.tools}
    text = llm.write(plan.template, results, period_label(tool_period))
    if not guard(text, results, tool_period):
        return Reply(HANDOFF_TEXT, handoff=True, tools_used=plan.tools, period=tool_period,
                     guard_blocked=True)
    return Reply(text, handoff=False, tools_used=plan.tools, period=tool_period)
