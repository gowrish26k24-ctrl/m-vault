# Project Template Setup

Reusable Flutter project template setup with a Copilot commit skill, a Windows
keylogger, a changelog helper, and a ready-to-paste build prompt.

## Folder contract

| Folder | Purpose |
|---|---|
| `assets/` | Screenshots in `assets/screenshots/` for README, changelog and store listings. |
| `.github/skills/commit/` | The single active GitHub Copilot Agent Skill, invoked as `/commit`. |
| `setup/` | OpenCode instructions, the preserved changelog helper, keylogger source and logs. |
| `apk/` | Release APKs copied here after `flutter build apk --release`. Generated, never hand-edited. |
| `Source-Code/` | The Flutter application. All `flutter` commands run from inside this folder. |

## Quick start (for a new project)

1. Copy the four project folders and the `.github/skills/commit/` folder into
   the new repository.
2. Open your AI chat, add/select an agent or model, then paste the block in
   `PROMPT.md`, filling in **app name**, **statement** and **outcome**.
3. Build and verify the Flutter app, copy the APK into `apk/`, and use `/commit`
   for commit checkpoints.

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
