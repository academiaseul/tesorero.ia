import random

from app.rut import check_digit, format_rut, is_valid, normalize, synthetic


def test_known_check_digits():
    assert check_digit(11_111_111) == "1"
    assert check_digit(12_345_678) == "5"
    assert is_valid("11.111.111-1")
    assert not is_valid("11.111.111-2")
    assert normalize("76.354.771-k") == "76354771-K"


def test_format():
    assert format_rut("123456785") == "12.345.678-5"


def test_synthetic_ruts_are_valid_and_in_synthetic_range():
    rng = random.Random(1)
    for _ in range(200):
        r = synthetic(rng)
        assert is_valid(r)
        assert 76_000_000 <= int(r.split("-")[0]) <= 77_999_999
