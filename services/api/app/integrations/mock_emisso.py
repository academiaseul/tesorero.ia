"""Mock adapter standing in for an Emisso integration.

It does NOT model any private Emisso API. It returns synthetic, deterministic documents
shaped after public SII concepts (RCV, DTE types) so the rest of the platform can be
built and tested. Same (rut, period) → same documents, every time.
"""

import calendar
import hashlib
import random
from datetime import date

from app.core.config import get_settings
from app.integrations.ports import ExternalDocument
from app.rut import synthetic
from app.tax.rules import apply_bp

CUSTOMERS = ["Comercial Andes Ficticia SpA", "Distribuidora Sur Demo Ltda",
             "Servicios Pacífico Ficticios SpA", "Inversiones Norte Demo SpA",
             "Constructora Valle Ficticia Ltda", "Clínica Austral Demo SpA",
             "Agrícola Los Robles Ficticia", "Tienda Cordillera Demo"]
SUPPLIERS = [("Proveedora Insumos Demo SpA", "insumos"),
             ("Arriendos Centro Ficticio Ltda", "arriendo"),
             ("Telecom Demo S.A.", "servicios_basicos"),
             ("Energía Ficticia S.A.", "servicios_basicos"),
             ("Nube Software Demo SpA", "software"),
             ("Agencia Creativa Ficticia", "marketing"),
             ("Transportes Rápidos Demo", "transporte")]
PROFESSIONALS = ["Ana Demo Pérez", "Luis Ficticio Soto", "Carla Ejemplo Rojas"]


def _rng(*parts: str) -> random.Random:
    seed = int(hashlib.sha256("|".join(parts).encode()).hexdigest()[:16], 16)
    return random.Random(seed)


class MockEmissoAdapter:
    name = "emisso-mock"
    is_mock = True

    def health(self) -> dict:
        return {"provider": self.name, "status": "ok", "mode": "mock",
                "detail": "Adaptador simulado: no se conecta a ningún servicio externo."}

    def list_documents(self, *, company_rut: str, period: str) -> list[ExternalDocument]:
        year, month = int(period[:4]), int(period[5:7])
        last_day = calendar.monthrange(year, month)[1]
        today = date.fromisoformat(get_settings().demo_today)
        if (year, month) > (today.year, today.month):
            return []
        if (year, month) == (today.year, today.month):
            last_day = today.day

        profile = _rng(company_rut)
        scale = profile.choice([400_000, 700_000, 1_100_000, 1_600_000])
        rng = _rng(company_rut, period)
        # Mild seasonality so charts tell a story: stronger in Q4.
        season = 1.0 + (0.08 * (month - 6) if month > 6 else 0.0)
        docs: list[ExternalDocument] = []

        def day() -> date:
            return date(year, month, rng.randint(1, last_day))

        def add(kind, doc_type, folio, name, rut, net, exempt, category):
            iva = apply_bp(net, 1900) if net else 0
            docs.append(ExternalDocument(kind, doc_type, folio, name, rut, day(), net, exempt,
                                         iva, net + exempt + iva, category))

        n_sales = max(1, int(rng.randint(4, 9) * (last_day / 30)))
        for i in range(n_sales):
            net = int(scale * season * rng.uniform(0.25, 0.9) / 100) * 100
            add("income", "factura_venta", f"{month}{i + 101}", rng.choice(CUSTOMERS),
                synthetic(rng), net, 0, "ventas")
        if rng.random() < 0.25:
            net = int(scale * rng.uniform(0.05, 0.15) / 100) * 100
            add("income", "nota_credito_emitida", f"{month}{901}", rng.choice(CUSTOMERS),
                synthetic(rng), net, 0, "ventas")

        n_purchases = max(1, int(rng.randint(4, 8) * (last_day / 30)))
        for i in range(n_purchases):
            supplier, category = rng.choice(SUPPLIERS)
            net = int(scale * rng.uniform(0.15, 0.55) / 100) * 100
            add("expense", "factura_compra", f"C{month}{i + 501}", supplier, synthetic(rng),
                net, 0, category)

        if rng.random() < 0.6 and last_day > 10:
            gross = int(scale * rng.uniform(0.1, 0.3) / 1000) * 1000
            add("expense", "boleta_honorarios_recibida", f"H{month}{rng.randint(10, 99)}",
                rng.choice(PROFESSIONALS), synthetic(rng, 10_000_000, 22_000_000), 0, gross,
                "honorarios")
        return docs
