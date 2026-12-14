import re
from functools import lru_cache

from pydantic import AliasChoices, Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Connection used by the running API. MUST be a non-superuser role without BYPASSRLS,
    # otherwise PostgreSQL row-level security is silently skipped.
    # APP_DATABASE_URL wins over DATABASE_URL, because hosted Postgres integrations
    # (e.g. Neon on Vercel) inject DATABASE_URL pointing at the *owner* role.
    database_url: str = Field(
        default="postgresql+psycopg://tesorero_app:tesorero_app_dev@127.0.0.1:54900/tesorero",
        validation_alias=AliasChoices("APP_DATABASE_URL", "DATABASE_URL"),
    )
    # Connection used for migrations and seeding (table owner, never the runtime role).
    owner_database_url: str = Field(
        default="postgresql+psycopg://tesorero_owner:@127.0.0.1:54900/tesorero",
        validation_alias=AliasChoices("OWNER_DATABASE_URL", "DATABASE_URL_UNPOOLED"),
    )
    # Serverless: no connection pool kept between invocations.
    db_null_pool: bool = False
    app_db_password: str = "tesorero_app_dev"

    jwt_secret: str = "dev-only-change-me-dev-only-change-me"
    jwt_ttl_minutes: int = 8 * 60
    demo_mode: bool = True
    storage_dir: str = ".storage"
    max_upload_bytes: int = 10 * 1024 * 1024
    cors_origins: list[str] = ["http://localhost:3000", "http://localhost:3001"]
    # The demo calendar is pinned so the synthetic data always tells the same story.
    demo_today: str = "2026-12-11"

    @field_validator("database_url", "owner_database_url")
    @classmethod
    def _driver(cls, v: str) -> str:
        """Accept plain postgres:// URLs (as hosting providers give them) and use psycopg 3."""
        return re.sub(r"^postgres(ql)?://", "postgresql+psycopg://", v)


@lru_cache
def get_settings() -> Settings:
    return Settings()
