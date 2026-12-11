from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Connection used by the running API. MUST be a non-superuser role without BYPASSRLS,
    # otherwise PostgreSQL row-level security is silently skipped.
    database_url: str = "postgresql+psycopg://tesorero_app:tesorero_app_dev@127.0.0.1:54900/tesorero"
    # Connection used for migrations and seeding (table owner).
    owner_database_url: str = "postgresql+psycopg://postgres:@127.0.0.1:54900/tesorero"
    app_db_password: str = "tesorero_app_dev"

    jwt_secret: str = "dev-only-change-me-dev-only-change-me"
    jwt_ttl_minutes: int = 8 * 60
    demo_mode: bool = True
    storage_dir: str = ".storage"
    max_upload_bytes: int = 10 * 1024 * 1024
    cors_origins: list[str] = ["http://localhost:3000", "http://localhost:3001"]
    # The demo calendar is pinned so the synthetic data always tells the same story.
    demo_today: str = "2026-12-11"


@lru_cache
def get_settings() -> Settings:
    return Settings()
