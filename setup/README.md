# Project Template Setup

WeddingVault project setup with an Expo React Native app, a Copilot commit
skill, a Windows keylogger, and a changelog helper.

## Folder contract

| Folder | Purpose |
|---|---|
| `assets/` | Screenshots in `assets/screenshots/` for README, changelog and store listings. |
| `.github/skills/commit/` | The single active GitHub Copilot Agent Skill, invoked as `/commit`. |
| `setup/` | OpenCode instructions, the preserved changelog helper, keylogger source and logs. |
| `apk/` | Android release artifacts copied here after an Expo Android build. Generated, never hand-edited. |
| `Source-Code/` | The Expo + React Native TypeScript application. |

## Quick start (for a new project)

1. Install Node.js and Android Studio / Android SDK.
2. Run `npm install` and `npm run android` from `Source-Code/`.
3. Generate native Android files with Expo prebuild as needed; configure native
   changes through `Source-Code/app.json` or Expo config plugins.
4. Copy signed release artifacts into `apk/` and use `/commit` for checkpoints.

## Mobile app

The Expo Router app uses TypeScript and includes WeddingVault dashboard,
planning checklist, guest list, budget, and settings screens. Starter content is
sample data; authentication, API integration, and local/offline persistence are
not connected yet. See `Source-Code/README.md` for the app structure and run
commands.

## The `/commit` skill

The skill is `.github/skills/commit/SKILL.md`, using GitHub Copilot's Agent
Skills format. Type `/commit` in GitHub Copilot Chat to invoke it. The skill
prints a read-only audit of the requested folders, tool availability and Git
state, then asks **“Commit these files?”** before any write.

After explicit confirmation, it commits only already-staged changes, preserves
the separate `CHANGELOG.md` progression commit, and pushes both commits to
`origin`. It does not display secrets or read keylogger log contents.

The existing helper remains at
`setup/.agents/skills/commit-progression-changelog-builder/scripts/update_changelog.py`.
The root `opencode.json` points OpenCode at `.github/skills/` and defines the
OpenCode `/commit` command using `setup/COMMIT_COMMAND.md`.

## The keylogger

`setup/keylogger/Windows/klog_main.cpp` is the Windows keyboard-hook source.
The helper scripts in the same directory build, run, and check it.
Keylogger logs are local data; the `/commit` workflow only checks whether a log
exists and never reads its contents.

## Repository safety

`*.log` files and `android/local.properties` are machine-specific and must not
be committed. Never force-push or stage the user's files automatically.
