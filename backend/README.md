# WeddingVault API

FastAPI REST backend for the WeddingVault Expo app. It provides wedding
workspaces, planning tasks, guest records, and budget items. The API validates
Supabase Auth JWTs and scopes data access by wedding membership.

## Requirements

- Python 3.11+
- SQLite for local development, or PostgreSQL (including Supabase)

## Local setup

```powershell
cd backend
py -3.11 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -e ".[dev]"
Copy-Item .env.example .env
```

Set `SUPABASE_URL` in `.env` to the Supabase project URL. The API obtains the
public signing keys from that project's JWKS endpoint to validate access
tokens and validates their issuer. `SUPABASE_JWKS_URL` and `SUPABASE_ISSUER`
can override the derived values for non-default project setups. Never put a
Supabase service-role key in this project or the mobile app.

For a local-only smoke run, SQLite is the default database. The REST API still
requires a valid Supabase access token for protected routes; use a development
Supabase project or inject a test user in tests. `GET /api/v1/health` is public.

## Database migrations

Apply the checked-in Alembic migrations before starting the API:

```powershell
alembic upgrade head
```

`DATABASE_URL` supports SQLite URLs such as `sqlite:///./weddingvault.db` and
PostgreSQL URLs such as `postgresql+psycopg://user:password@host:5432/database`.
For Supabase, use a server-side connection string and keep credentials in the
untracked `.env` file. Configure database SSL according to the chosen Supabase
connection mode.

## Run and verify

```powershell
uvicorn app.main:app --reload
```

Development tools:

```powershell
ruff check app tests alembic
pytest
```

- OpenAPI UI: `http://127.0.0.1:8000/docs`
- Readiness check: `GET /api/v1/health`
- API routes: `GET|POST /api/v1/weddings`, plus wedding-scoped
  `/tasks`, `/guests`, and `/budget-items` resources.

Run tests with `pytest`. Tests use an isolated in-memory SQLite database and a
test-only current-user dependency override.

## API behavior

- Protected endpoints require `Authorization: Bearer <Supabase access token>`.
- JWT signature, issuer, expiration, and audience are validated against the
  configured Supabase project.
- A caller can access a wedding only while they have an active membership.
- Resource identifiers are UUIDs; money amounts are integer minor units, with
  an explicit currency code.
- Error responses have a stable `error.code`, safe `error.message`, and
  server-generated `error.request_id`. Internal error details are logged with
  the request ID and are not sent to clients.
- Health is a database readiness check, not an application-data endpoint.

## Environment variables

See `.env.example`. In production, provide a PostgreSQL `DATABASE_URL`,
`SUPABASE_URL` (or explicit `SUPABASE_JWKS_URL`), a restrictive comma-separated
`CORS_ORIGINS` list, and an appropriate `APP_ENV`. Do not commit `.env`.
