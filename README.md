# WeddingVault

WeddingVault is a wedding-planning mobile app built with Expo, React Native,
and TypeScript.

## Run the app

```powershell
cd Source-Code
npm install
npm run start
```

For Android development, configure Android Studio and the Android SDK, then run
`npm run android` from `Source-Code/`. See [the mobile app README](Source-Code/Readme.md)
for the app structure, Android identity, and current preview limitations.

## Supabase database

The Supabase-native schema for user profiles, weddings, categories, and
purchases is in [`supabase/migrations/`](supabase/migrations/). Apply the
migration to a Supabase project using the Supabase CLI or SQL Editor. It uses
Supabase Auth user IDs and enables row-level security so authenticated users
can access only their own profile and weddings (and the related categories and
purchases). This schema is separate from the FastAPI/Alembic schema described
below.

## FastAPI backend

The REST API lives in [`backend/`](backend/). See its
[README](backend/README.md) for Python setup, environment variables, Supabase
JWT configuration, database migrations, and API routes.