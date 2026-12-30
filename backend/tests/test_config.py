import pytest
from pydantic import ValidationError

from app.core.config import Settings


@pytest.mark.parametrize(
    ("database_url", "expected_url"),
    [
        ("postgres://db.invalid/weddingvault", "postgresql+psycopg://db.invalid/weddingvault"),
        (
            "postgresql://db.invalid/weddingvault",
            "postgresql+psycopg://db.invalid/weddingvault",
        ),
    ],
)
def test_postgres_urls_use_the_installed_psycopg_driver(
    database_url: str,
    expected_url: str,
) -> None:
    settings = Settings(_env_file=None, database_url=database_url)

    assert settings.database_url == expected_url


def test_blank_optional_supabase_urls_are_unconfigured() -> None:
    settings = Settings(
        _env_file=None,
        supabase_url=" ",
        supabase_jwks_url="",
        supabase_issuer="",
    )

    assert settings.effective_jwks_url is None
    assert settings.effective_issuer is None


def test_production_rejects_sqlite_database() -> None:
    with pytest.raises(ValidationError):
        Settings(
            _env_file=None,
            app_env="production",
            database_url="sqlite:///./weddingvault.db",
            supabase_url="https://example.supabase.co",
        )
