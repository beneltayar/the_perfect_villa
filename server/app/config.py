from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    supabase_url: str = ""
    supabase_service_role_key: str = ""
    supabase_jwt_secret: str = ""
    allowed_emails: str = ""
    cors_origins: str = "http://localhost:5173"

    # Local development without Supabase: in-memory storage and "dev:<name>" bearer tokens.
    dev_mode: bool = False

    # Friend boost rules (VISION §9).
    boost_mult: float = 2.0
    boost_minutes: int = 10
    boost_cooldown_minutes: int = 30
    online_window_seconds: int = 120

    @property
    def allowed_email_set(self) -> set[str]:
        return {e.strip().lower() for e in self.allowed_emails.split(",") if e.strip()}

    @property
    def cors_origin_list(self) -> list[str]:
        return [o.strip() for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
