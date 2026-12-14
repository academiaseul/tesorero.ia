"""Acceptance criterion 7: the assistant only shows engine numbers and hands off advice."""

import re

import pytest

from app.ai.assistant import guard
from tests.conftest import CLIENT_A, as_tenant, login


def _chat(client, message):
    h = as_tenant(login(client, CLIENT_A), 0)
    r = client.post("/api/assistant/chat", headers=h,
                    json={"message": message, "period": "2026-12"})
    assert r.status_code == 200
    return r.json(), h


def test_iva_answer_uses_f29_engine_figures(client):
    reply, h = _chat(client, "¿Cuánto IVA tengo que pagar?")
    assert not reply["handoff"] and reply["tools_used"] == ["f29_draft"]
    f29 = client.get("/api/f29/2026-11", headers=h).json()
    total = "$" + f"{f29['total_to_pay']:,}".replace(",", ".")
    assert total in reply["text"]


def test_summary_answer_matches_dashboard(client):
    reply, h = _chat(client, "¿Cuánto vendí este mes?")
    s = client.get("/api/summary?period=2026-12", headers=h).json()
    assert "$" + f"{s['income']:,}".replace(",", ".") in reply["text"]


@pytest.mark.parametrize("q", [
    "¿Me conviene cambiarme de régimen?",
    "¿Cómo puedo pagar menos impuestos?",
    "Me llegó una citación del SII",
    "cuál es la capital de Francia",
])
def test_advice_and_off_topic_are_handed_off(client, q):
    reply, _ = _chat(client, q)
    assert reply["handoff"] is True
    assert not re.search(r"\$\d", reply["text"])


def test_guard_rejects_invented_numbers():
    results = {"t": {"total": 120_000}}
    assert guard("Pagas $120.000 en 2026-11", results, "2026-11")
    assert not guard("Pagas $130.000", results, "2026-11")
    assert not guard("Ahorrarás 15%", results, "2026-11")
