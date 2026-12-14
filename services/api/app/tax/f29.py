"""Deterministic F29 draft computation (simplified régimen Pro Pyme general).

`compute` is a pure function of its inputs: same movements + same rule version + same
carryover → same lines and same `input_hash`. The hash is what an accountant approves;
if anything underneath changes, the approval no longer matches.
"""

import hashlib
import json
from dataclasses import asdict, dataclass, field

from app.tax.rules import RuleSet, apply_bp

# Document types that carry IVA débito (sales) / crédito (purchases).
SALES_AFFECTED = {"factura_venta", "boleta_venta"}
SALES_CREDIT_NOTES = {"nota_credito_emitida"}
SALES_EXEMPT = {"factura_exenta_venta"}
PURCHASE_AFFECTED = {"factura_compra"}
PURCHASE_CREDIT_NOTES = {"nota_credito_recibida"}
HONORARIOS = {"boleta_honorarios_recibida"}


@dataclass(frozen=True)
class MovementIn:
    id: str
    kind: str
    doc_type: str
    net_amount: int
    exempt_amount: int
    iva_amount: int
    total_amount: int


@dataclass
class F29Line:
    code: str
    label: str
    amount: int
    explanation: str
    sources: list[str] = field(default_factory=list)


@dataclass
class F29Draft:
    period: str
    rule_version: str
    lines: list[F29Line]
    total_to_pay: int
    carryover_out: int
    input_hash: str
    validated_rules: bool

    def line(self, code: str) -> F29Line:
        return next(line for line in self.lines if line.code == code)

    def to_json(self) -> dict:
        return {
            "period": self.period,
            "rule_version": self.rule_version,
            "lines": [asdict(line) for line in self.lines],
            "total_to_pay": self.total_to_pay,
            "carryover_out": self.carryover_out,
            "input_hash": self.input_hash,
            "validated_rules": self.validated_rules,
        }


def input_hash(
    period: str, rules: RuleSet, ppm_rate_bp: int, carryover_in: int, movements: list[MovementIn]
) -> str:
    payload = {
        "period": period,
        "rule_version": rules.version,
        "ppm_rate_bp": ppm_rate_bp,
        "carryover_in": carryover_in,
        "movements": sorted(
            [m.id, m.doc_type, m.net_amount, m.exempt_amount, m.iva_amount, m.total_amount]
            for m in movements
        ),
    }
    return hashlib.sha256(json.dumps(payload, separators=(",", ":")).encode()).hexdigest()


def compute(
    *,
    period: str,
    rules: RuleSet,
    ppm_rate_bp: int,
    carryover_in: int,
    movements: list[MovementIn],
) -> F29Draft:
    if carryover_in < 0:
        raise ValueError("carryover_in must be >= 0")

    def pick(types: set[str]) -> list[MovementIn]:
        return [m for m in movements if m.doc_type in types]

    sales = pick(SALES_AFFECTED)
    sales_nc = pick(SALES_CREDIT_NOTES)
    sales_exempt = pick(SALES_EXEMPT)
    purchases = pick(PURCHASE_AFFECTED)
    purchases_nc = pick(PURCHASE_CREDIT_NOTES)
    honorarios = pick(HONORARIOS)

    debits = sum(m.iva_amount for m in sales) - sum(m.iva_amount for m in sales_nc)
    credits = sum(m.iva_amount for m in purchases) - sum(m.iva_amount for m in purchases_nc)
    available_credit = credits + carryover_in

    iva_due = max(0, debits - available_credit)
    carryover_out = max(0, available_credit - debits)

    ppm_base = (
        sum(m.net_amount + m.exempt_amount for m in sales)
        + sum(m.exempt_amount for m in sales_exempt)
        - sum(m.net_amount + m.exempt_amount for m in sales_nc)
    )
    ppm_base = max(0, ppm_base)
    ppm = apply_bp(ppm_base, ppm_rate_bp)

    retention = sum(apply_bp(m.total_amount, rules.honorarios_retention_bp) for m in honorarios)

    total = iva_due + ppm + retention

    def ids(*groups: list[MovementIn]) -> list[str]:
        return sorted(m.id for g in groups for m in g)

    def pct(bp: int) -> str:
        return f"{bp / 100:g}".replace(".", ",") + " %"

    iva_pct = pct(rules.iva_rate_bp)
    lines = [
        F29Line("538", rules.codes["538"], debits,
                f"IVA que cobraste en tus ventas ({iva_pct}), menos notas de crédito emitidas.",
                ids(sales, sales_nc)),
        F29Line("537", rules.codes["537"], credits,
                "IVA que pagaste en tus compras con factura, menos notas de crédito recibidas.",
                ids(purchases, purchases_nc)),
        F29Line("089", rules.codes["089"], iva_due,
                "Débitos menos créditos y remanente del mes anterior. Si es negativo, es 0 "
                "y la diferencia pasa como remanente.", []),
        F29Line("077", rules.codes["077"], carryover_out,
                "Crédito fiscal que te sobra y usarás el próximo mes.", []),
        F29Line("563", rules.codes["563"], ppm_base,
                "Tus ventas netas del mes: la base para el pago provisional mensual.",
                ids(sales, sales_exempt, sales_nc)),
        F29Line("062", rules.codes["062"], ppm,
                f"Pago provisional mensual: {pct(ppm_rate_bp)} de la base. Es un anticipo "
                "del impuesto a la renta anual.", []),
        F29Line("151", rules.codes["151"], retention,
                f"Retención de {pct(rules.honorarios_retention_bp)} sobre boletas de "
                "honorarios que recibiste. La pagas tú por cuenta del prestador.",
                ids(honorarios)),
        F29Line("091", rules.codes["091"], total,
                "IVA determinado + PPM + retenciones.", []),
    ]

    return F29Draft(
        period=period,
        rule_version=rules.version,
        lines=lines,
        total_to_pay=total,
        carryover_out=carryover_out,
        input_hash=input_hash(period, rules, ppm_rate_bp, carryover_in, movements),
        validated_rules=rules.validated_by is not None,
    )
