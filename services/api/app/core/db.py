from collections.abc import Iterator
from functools import lru_cache

from sqlalchemy import Engine, create_engine, text
from sqlalchemy.orm import DeclarativeBase, Session
from sqlalchemy.pool import NullPool

from app.core.config import get_settings


class Base(DeclarativeBase):
    pass


@lru_cache
def get_engine() -> Engine:
    settings = get_settings()
    if settings.db_null_pool:
        return create_engine(settings.database_url, poolclass=NullPool)
    return create_engine(settings.database_url, pool_pre_ping=True)


def set_rls_context(session: Session, *, user_id: str, role: str, tenant_id: str | None) -> None:
    """Bind the request identity to the current transaction (SET LOCAL semantics).

    PostgreSQL RLS policies read these settings; they reset when the transaction ends,
    so a pooled connection never leaks one request's identity into the next.
    """
    session.execute(
        text(
            "select set_config('app.user_id', :u, true), set_config('app.role', :r, true), "
            "set_config('app.tenant_id', :t, true)"
        ),
        {"u": user_id, "r": role, "t": tenant_id or ""},
    )


def anonymous_session() -> Iterator[Session]:
    with Session(get_engine()) as session, session.begin():
        set_rls_context(session, user_id="", role="anonymous", tenant_id=None)
        yield session
