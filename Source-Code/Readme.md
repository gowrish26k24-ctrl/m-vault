# WeddingVault mobile app

WeddingVault is an Expo + React Native app written in TypeScript. This starter
includes a mobile-first wedding dashboard, checklist, guest list, budget view,
settings screen, and Expo Router navigation. The visible records are sample
data; authentication, API calls, persistence, and backend synchronization are
not connected to the mobile app yet. A separate FastAPI service is in
`../backend/`.

## Requirements

- Node.js supported by the installed Expo SDK
- Android Studio / Android SDK and an emulator or connected Android device for
  local Android runs

## Run

```powershell
npm install
npm run start
npm run android
```

`npm run android:prebuild` generates the native Android project through Expo
Continuous Native Generation. Native project files are generated output; make
native changes through `app.json` or Expo config plugins.

## Structure

```text
src/
  app/                  Expo Router layouts and screens
    (tabs)/             Home, planning, guests, and budget tabs
  components/
    layout/             Shared screen and header layouts
    ui/                 Reusable cards, progress bars, and checklist rows
  constants/            Design tokens
  features/
    budget/data/        Budget example records
    guests/data/        Guest example records
    planning/data/      Checklist example records
  lib/                  Shared formatting helpers
assets/                 App icon, splash and font assets
app.json                Expo identity and Android configuration
```

## Android identity

The Expo config uses the application ID `com.weddingvault.app`, a WeddingVault
deep-link scheme, adaptive launcher icon assets, and portrait orientation. No
Android permissions are requested by this starter.
