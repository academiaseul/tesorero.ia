"""Provider-neutral integration ports.

Real adapters (Emisso, SII, bancos, Previred, ERP) are added only after their API
contract and access are verified and approved. Every port is READ-ONLY: there is no
method to declare, sign, issue or pay.
"""

from dataclasses import dataclass
from datetime import date
from typing import Protocol


@dataclass(frozen=True)
class ExternalDocument:
    """A tax document as reported by a registry such as the RCV (Registro de Compras y Ventas)."""
    kind: str  # income | expense
    doc_type: str
    folio: str
    counterparty_name: str
    counterparty_rut: str
    issue_date: date
    net_amount: int
    exempt_amount: int
    iva_amount: int
    total_amount: int
    category: str


class AccountingDataProvider(Protocol):
    name: str
    is_mock: bool

    def list_documents(self, *, company_rut: str, period: str) -> list[ExternalDocument]: ...

    def health(self) -> dict: ...
