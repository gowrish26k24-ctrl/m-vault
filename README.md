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

## FastAPI backend

The REST API lives in [`backend/`](backend/). See its
[README](backend/README.md) for Python setup, environment variables, Supabase
JWT configuration, database migrations, and API routes.