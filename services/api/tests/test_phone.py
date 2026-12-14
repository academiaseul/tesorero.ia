import pytest

from app.phone import PHONE_ERROR, format_mobile, normalize_mobile

# All numbers here are fictitious (+56 9 0000 01xx).


@pytest.mark.parametrize("raw", [
    "+56 9 0000 0101",
    "+56900000101",
    "56900000101",
    "900000101",
    "9 0000 0101",
    "56 9 0000-0101",
    "+56 (9) 0000-0101",
    "(+56) 9 0000.0101",
    "  +56 9 0000 0101  ",
    "+56 9 0000 0101",  # non-breaking spaces pasted from a document
])
def test_normalize_accepts_common_spellings(raw):
    assert normalize_mobile(raw) == "+56900000101"


@pytest.mark.parametrize("raw", [None, "", "   ", "\t"])
def test_normalize_blank_is_none(raw):
    assert normalize_mobile(raw) is None


@pytest.mark.parametrize("raw", [
    "12345",
    "+56 2 2000 0101",      # landline (area code 2), not a mobile
    "800000101",            # 9 digits but not starting with 9
    "+9 0000 0101",         # "+" without the Chilean country code
    "+1 900 000 0101",      # foreign country code
    "+56 9 0000 01011",     # one digit too many
    "56 9 0000 010",        # one digit too few
    "9 0000 010a",          # letters are not silently dropped
    "9#0000#0101",          # unsupported separator
    "9+00000101",           # "+" only allowed at the start
    "٩٠٠٠٠٠١٠١",  # non-ASCII digits
    "9" * 60,               # absurdly long input
])
def test_normalize_rejects_invalid(raw):
    with pytest.raises(ValueError, match="Celular inválido"):
        normalize_mobile(raw)


def test_error_message_shows_expected_format():
    assert PHONE_ERROR == "Celular inválido: usa el formato +56 9 1234 5678"


def test_format_mobile():
    assert format_mobile("+56900000101") == "+56 9 0000 0101"
    assert format_mobile(None) is None
    assert format_mobile("") is None
    # Unexpected stored values are shown as they are, never mangled.
    assert format_mobile("legacy-value") == "legacy-value"


def test_round_trip():
    stored = normalize_mobile("9 0000 0102")
    assert stored == "+56900000102"
    assert format_mobile(stored) == "+56 9 0000 0102"
    assert normalize_mobile(format_mobile(stored)) == stored
