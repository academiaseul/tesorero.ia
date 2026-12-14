"""Versioned tax parameters.

Every parameter here MUST be validated by a FyR accountant before it is used for a real
client. Until then `validated_by` stays None and the UI labels every F29 as a draft
pending validation. Rates are expressed in basis points (1 bp = 0.01%) so all
arithmetic stays in integers.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class RuleSet:
    version: str
    year: int
    iva_rate_bp: int
    # Retención sobre boletas de honorarios recibidas (Ley 21.133 schedule).
    honorarios_retention_bp: int
    # F29 code labels are reference only: confirm against the current SII form.
    codes: dict[str, str]
    validated_by: str | None = None
    notes: str = ""


_CODES = {
    "538": "Total débitos",
    "537": "Total créditos",
    "077": "Remanente de crédito fiscal para el período siguiente",
    "089": "IVA determinado",
    "563": "Base imponible PPM (ingresos brutos del mes)",
    "062": "PPM neto determinado",
    "151": "Retención de impuesto sobre honorarios",
    "091": "Total a pagar dentro del plazo legal",
}

RULES: dict[str, RuleSet] = {
    "CL-2026.1": RuleSet(
        version="CL-2026.1",
        year=2026,
        iva_rate_bp=1900,
        honorarios_retention_bp=1525,
        codes=_CODES,
        notes="Pro Pyme general, caso simple. Remanente sin reajuste UTM (limitación MVP).",
    ),
}


def rules_for_period(period: str) -> RuleSet:
    year = int(period[:4])
    for rule in RULES.values():
        if rule.year == year:
            return rule
    raise LookupError(f"No hay reglas tributarias cargadas para {year}")


def apply_bp(amount: int, rate_bp: int) -> int:
    """amount * rate, rounded half-up to the peso, integer-only."""
    if amount < 0:
        return -apply_bp(-amount, rate_bp)
    return (amount * rate_bp + 5_000) // 10_000
