"""Drop FORCE ROW LEVEL SECURITY.

FORCE makes RLS apply to the table owner too. On hosted Postgres (Neon, RDS...) the
owner is not a superuser, so FORCE broke the SECURITY DEFINER helpers
(app_can_access, app_register_company) and owner-run seeding. Isolation does not depend
on it: the runtime role `tesorero_app` is not the owner, so RLS always applies to it.
A test asserts the runtime role is neither owner, superuser nor BYPASSRLS.

Revision ID: 0002
Revises: 0001
"""

from alembic import op

revision = "0002"
down_revision = "0001"

TABLES = ("tenants", "memberships", "firm_assignments", "documents", "movements",
          "f29_returns", "audit_log")


def upgrade() -> None:
    for t in TABLES:
        op.execute(f"alter table {t} no force row level security")


def downgrade() -> None:
    for t in TABLES:
        op.execute(f"alter table {t} force row level security")
