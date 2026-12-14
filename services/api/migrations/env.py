from alembic import context
from sqlalchemy import create_engine

from app.core.config import get_settings

url = context.config.attributes.get("url") or get_settings().owner_database_url


def run() -> None:
    engine = create_engine(url)
    with engine.connect() as connection:
        context.configure(connection=connection)
        with context.begin_transaction():
            context.run_migrations()


run()
