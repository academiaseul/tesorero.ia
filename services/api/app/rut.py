"""Chilean RUT helpers. Synthetic data uses the 76.000.000–77.999.999 company range."""

import random
import re


def check_digit(body: int) -> str:
    total, factor = 0, 2
    for digit in reversed(str(body)):
        total += int(digit) * factor
        factor = 2 if factor == 7 else factor + 1
    rest = 11 - total % 11
    return {11: "0", 10: "K"}.get(rest, str(rest))


def normalize(rut: str) -> str:
    clean = re.sub(r"[^0-9kK]", "", rut).upper()
    if len(clean) < 2:
        raise ValueError("RUT inválido")
    return f"{int(clean[:-1])}-{clean[-1]}"


def is_valid(rut: str) -> bool:
    try:
        body, dv = normalize(rut).split("-")
    except ValueError:
        return False
    return check_digit(int(body)) == dv


def format_rut(rut: str) -> str:
    body, dv = normalize(rut).split("-")
    return f"{int(body):,}".replace(",", ".") + f"-{dv}"


def synthetic(rng: random.Random, low: int = 76_000_000, high: int = 77_999_999) -> str:
    body = rng.randint(low, high)
    return f"{body}-{check_digit(body)}"
