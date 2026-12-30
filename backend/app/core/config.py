from functools import lru_cache
from urllib.parse import urlsplit

from pydantic import field_validator, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "WeddingVault API"
    app_env: str = "development"
    api_v1_prefix: str = "/api/v1"
    database_url: str = "sqlite:///./weddingvault.db"
    supabase_url: str | None = None
    supabase_jwks_url: str | None = None
    supabase_issuer: str | None = None
    supabase_jwt_audience: str = "authenticated"
    cors_origins: str = "http://localhost:8081,http://localhost:19006"
    log_level: str = "INFO"

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    @field_validator("database_url")
    @classmethod
    def validate_database_url(cls, value: str) -> str:
        database_url = value.strip()
        if not database_url:
            raise ValueError("DATABASE_URL must not be empty")
        if database_url.startswith(("postgres://", "postgresql://")):
            if database_url.startswith("postgres://"):
                return database_url.replace("postgres://", "postgresql+psycopg://", 1)
            return database_url.replace("postgresql://", "postgresql+psycopg://", 1)
        if not database_url.startswith(("sqlite:", "postgresql+psycopg://")):
            raise ValueError("DATABASE_URL must use SQLite or PostgreSQL via psycopg")
        return database_url

    @field_validator("supabase_url", "supabase_jwks_url", "supabase_issuer", mode="before")
    @classmethod
    def normalize_optional_urls(cls, value: str | None) -> str | None:
        if value is None:
            return None
        normalized = value.strip()
        return normalized or None

    @field_validator("log_level")
    @classmethod
    def validate_log_level(cls, value: str) -> str:
        level = value.strip().upper()
        if level not in {"DEBUG", "INFO", "WARNING", "ERROR", "CRITICAL"}:
            raise ValueError("LOG_LEVEL must be DEBUG, INFO, WARNING, ERROR, or CRITICAL")
        return level

    @field_validator("api_v1_prefix")
    @classmethod
    def normalize_api_prefix(cls, value: str) -> str:
        prefix = "/" + value.strip("/")
        if prefix == "/":
            raise ValueError("API_V1_PREFIX must not be empty")
        return prefix

    @field_validator("app_env")
    @classmethod
    def validate_environment(cls, value: str) -> str:
        environment = value.strip().lower()
        if environment not in {"development", "test", "production"}:
            raise ValueError("APP_ENV must be development, test, or production")
        return environment

    @model_validator(mode="after")
    def validate_production_configuration(self) -> "Settings":
        if self.app_env == "production":
            if self.database_url.startswith("sqlite"):
                raise ValueError("Production requires a PostgreSQL DATABASE_URL")
            jwks_url = self.effective_jwks_url
            issuer = self.effective_issuer
            if not jwks_url or not issuer:
                raise ValueError("Production requires Supabase JWKS URL and issuer configuration")
            if (
                urlsplit(jwks_url).scheme != "https"
                or urlsplit(issuer).scheme != "https"
            ):
                raise ValueError("Production Supabase URLs must use HTTPS")
            if "*" in self.allowed_origins:
                raise ValueError("Production CORS_ORIGINS must not contain a wildcard")
        return self

    @property
    def effective_jwks_url(self) -> str | None:
        if self.supabase_jwks_url:
            return self.supabase_jwks_url.rstrip("/")
        if self.supabase_url:
            return f"{self.supabase_url.rstrip('/')}/auth/v1/.well-known/jwks.json"
        return None

    @property
    def effective_issuer(self) -> str | None:
        if self.supabase_issuer:
            return self.supabase_issuer.rstrip("/")
        if self.supabase_url:
            return f"{self.supabase_url.rstrip('/')}/auth/v1"
        return None

    @property
    def allowed_origins(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
