# Repository workflow

Use the single commit skill at
`.github/skills/commit/SKILL.md` for `/commit` in GitHub Copilot Chat and
OpenCode.

The audit is read-only. Do not display file contents, diffs, remote URLs, or
keylogger log contents. Complete the audit report and ask exactly
“Commit these files?” before any write. Without an explicit affirmative answer,
do not modify, stage, unstage, commit, or push anything.

After confirmation, preserve the staged-only primary commit, the separate
`CHANGELOG.md` progression commit, and the existing push to `origin`. Never
stage the user's files, force-push, commit `android/local.properties`, or
expose credentials or secrets.

The changelog helper remains at
`.agents/skills/commit-progression-changelog-builder/scripts/update_changelog.py`
under `setup/`. Keylogger logs may be checked for existence but their contents
must never be read.
