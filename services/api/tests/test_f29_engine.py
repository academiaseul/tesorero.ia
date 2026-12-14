"""Golden tests for the deterministic F29 engine. Every expected value is hand-computed."""

import pytest

from app.tax.f29 import MovementIn, compute
from app.tax.rules import RULES, apply_bp, rules_for_period

R = RULES["CL-2026.1"]


def mv(i, doc_type, net=0, exempt=0, iva=None, total=None):
    kind = "income" if doc_type in ("factura_venta", "boleta_venta", "factura_exenta_venta",
                                    "nota_credito_emitida") else "expense"
    iva = apply_bp(net, 1900) if iva is None else iva
    return MovementIn(f"m{i}", kind, doc_type, net, exempt, iva,
                      total if total is not None else net + exempt + iva)


GOLDEN = [
    mv(1, "factura_venta", net=1_000_000),          # IVA 190.000
    mv(2, "factura_venta", net=500_000),            # IVA  95.000
    mv(3, "nota_credito_emitida", net=100_000),     # IVA -19.000
    mv(4, "factura_exenta_venta", exempt=200_000),
    mv(5, "factura_compra", net=400_000),           # IVA  76.000
    mv(6, "nota_credito_recibida", net=50_000),     # IVA  -9.500
    mv(7, "boleta_honorarios_recibida", exempt=300_000),
    mv(8, "gasto_sin_documento", exempt=12_000),
]


def test_rates_are_pinned():
    assert R.iva_rate_bp == 1900
    assert R.honorarios_retention_bp == 1525
    # Not yet signed off by FyR: drafts must say so.
    assert R.validated_by is None


def test_golden_period():
    d = compute(period="2026-11", rules=R, ppm_rate_bp=25, carryover_in=10_000,
                movements=GOLDEN)
    assert d.line("538").amount == 190_000 + 95_000 - 19_000 == 266_000
    assert d.line("537").amount == 76_000 - 9_500 == 66_500
    assert d.line("089").amount == 266_000 - 66_500 - 10_000 == 189_500
    assert d.line("077").amount == 0
    assert d.line("563").amount == 1_000_000 + 500_000 + 200_000 - 100_000 == 1_600_000
    assert d.line("062").amount == 4_000  # 0,25 %
    assert d.line("151").amount == 45_750  # 15,25 % de 300.000
    assert d.line("091").amount == d.total_to_pay == 189_500 + 4_000 + 45_750
    assert set(d.line("538").sources) == {"m1", "m2", "m3"}
    assert d.validated_rules is False


def test_carryover_when_credits_exceed_debits():
    movs = [mv(1, "factura_venta", net=100_000), mv(2, "factura_compra", net=300_000)]
    d = compute(period="2026-11", rules=R, ppm_rate_bp=25, carryover_in=5_000, movements=movs)
    assert d.line("089").amount == 0
    assert d.line("077").amount == 57_000 - 19_000 + 5_000
    assert d.total_to_pay == apply_bp(100_000, 25)


def test_empty_period():
    d = compute(period="2026-11", rules=R, ppm_rate_bp=25, carryover_in=0, movements=[])
    assert d.total_to_pay == 0
    assert all(line.amount == 0 for line in d.lines)


def test_deterministic_and_order_independent_hash():
    a = compute(period="2026-11", rules=R, ppm_rate_bp=25, carryover_in=0, movements=GOLDEN)
    b = compute(period="2026-11", rules=R, ppm_rate_bp=25, carryover_in=0,
                movements=list(reversed(GOLDEN)))
    assert a.to_json() == b.to_json()
    c = compute(period="2026-11", rules=R, ppm_rate_bp=25, carryover_in=0,
                movements=GOLDEN[:-1])
    assert c.input_hash != a.input_hash


def test_ppm_rate_change_changes_hash():
    a = compute(period="2026-11", rules=R, ppm_rate_bp=25, carryover_in=0, movements=GOLDEN)
    b = compute(period="2026-11", rules=R, ppm_rate_bp=50, carryover_in=0, movements=GOLDEN)
    assert a.input_hash != b.input_hash


@pytest.mark.parametrize("amount,rate,expected", [
    (100, 1900, 19), (1, 1900, 0), (3, 1900, 1), (50, 1525, 8), (0, 1900, 0),
    (-100, 1900, -19),
])
def test_round_half_up(amount, rate, expected):
    assert apply_bp(amount, rate) == expected


def test_unknown_year_rejected():
    with pytest.raises(LookupError):
        rules_for_period("2031-01")


def test_negative_carryover_rejected():
    with pytest.raises(ValueError):
        compute(period="2026-11", rules=R, ppm_rate_bp=25, carryover_in=-1, movements=[])
