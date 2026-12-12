"""Chilean mobile number helpers.

Stored form: "+569XXXXXXXX" (country code 56, then 9 digits starting with 9).
Display form: "+56 9 1234 5678".
"""

import re

PHONE_ERROR = "Celular inválido: usa el formato +56 9 1234 5678"

# Separators people type between digit groups. Anything else (letters, "#", "/"...) is
# rejected rather than silently dropped.
_SEPARATORS = re.compile(r"[\s\-.()]+")
_DIGITS = re.compile(r"[0-9]+")
_STORED = re.compile(r"\+569[0-9]{8}")
_MAX_INPUT = 40


def normalize_mobile(raw: str | None) -> str | None:
    """Return "+569XXXXXXXX", or None for an empty value. Raises ValueError otherwise.

    Accepts "+56 9 1234 5678", "+56912345678", "912345678", "9 1234 5678",
    "56 9 1234-5678" and similar spellings with spaces, dashes, dots or parentheses.
    """
    if raw is None:
        return None
    text = raw.strip()
    if not text:
        return None
    if len(text) > _MAX_INPUT:
        raise ValueError(PHONE_ERROR)
    compact = _SEPARATORS.sub("", text)
    has_plus = compact.startswith("+")
    digits = compact[1:] if has_plus else compact
    if not _DIGITS.fullmatch(digits):
        raise ValueError(PHONE_ERROR)
    if len(digits) == 11 and digits.startswith("56"):
        digits = digits[2:]
    elif has_plus:
        # A leading "+" must be followed by the Chilean country code.
        raise ValueError(PHONE_ERROR)
    if len(digits) != 9 or digits[0] != "9":
        raise ValueError(PHONE_ERROR)
    return f"+56{digits}"


def format_mobile(stored: str | None) -> str | None:
    """Display form: "+56912345678" -> "+56 9 1234 5678".

    Values not in the stored form are returned unchanged rather than mangled.
    """
    if not stored:
        return None
    if not _STORED.fullmatch(stored):
        return stored
    return f"+56 9 {stored[4:8]} {stored[8:]}"
