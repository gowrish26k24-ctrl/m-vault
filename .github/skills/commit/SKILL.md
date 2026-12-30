---
name: commit
description: Run a read-only repository and Git audit, then, only after explicit confirmation, commit already-staged changes, update the progression changelog, and push the commits.
---

# Commit audit and progression workflow

Use this skill for `/commit`. Do not create or modify an agent, and do not start
the commit workflow from a general request to inspect the repository.

## 1. Run a read-only audit

Run all inventory and status checks from the repository root. Do not run project
scripts, build tools, keylogger programs, or commands that write files, change
Git state, or contact a remote.

### Requested file inventory

Print file paths (not file contents) under `Source-Code/`, `apk/`, `assets/`,
and `setup/`. Include hidden files. Exclude any path containing a `.dart_tool`,
`build`, or `.idea` directory; files ending in `.iml`; and
`android/local.properties`.

On Windows PowerShell, use:

```powershell
$repoRoot = (Get-Location).Path.TrimEnd('\')
$excluded = '\\(?:\.dart_tool|build|\.idea)(?:\\|$)|\\android\\local\.properties$'
foreach ($root in 'Source-Code', 'apk', 'assets', 'setup') {
    Write-Output "[$root]"
    if (-not (Test-Path -LiteralPath $root -PathType Container)) {
        Write-Output 'MISSING'
        continue
    }
    Get-ChildItem -LiteralPath $root -File -Recurse -Force -ErrorAction Stop |
        Where-Object {
            $_.Name -notlike '*.iml' -and $_.FullName -notmatch $excluded
        } |
        ForEach-Object { $_.FullName.Substring($repoRoot.Length + 1) }
}
```

For other shells, enumerate the same four directories recursively with hidden
files included and apply the identical exclusions. If an inventory check
errors or a requested directory is missing, report that explicitly; do not
present a partial inventory as complete.

### Installation and configuration checks

For each of Flutter, Git, Python, ADB, and OpenCode, check whether its command
is available using command lookup only (`Get-Command` in PowerShell). Show
`PASS` or `MISSING`. Do not invoke the tools to obtain versions: first-run
commands may write caches or contact a remote. Do not print command paths or
environment-variable values.

Also report configuration checks as `PASS` or `MISSING`:

- Flutter project configuration: `Source-Code/pubspec.yaml` exists.
- Android SDK configuration: `ANDROID_HOME` or `ANDROID_SDK_ROOT` is set; report
  only whether one is set, never its value.
- Git repository configuration: current branch is available and an `origin`
  remote is configured. Use `git remote` to check names only; never print a
  remote URL.
- OpenCode configuration: `opencode.json` parses and points to `.github/skills`,
  includes `setup/AGENTS.md`, and defines the `commit` command.
- Copilot skill configuration: `.github/skills/commit/SKILL.md` exists.
- Changelog helper configuration: the existing
  `setup/.agents/skills/commit-progression-changelog-builder/scripts/update_changelog.py`
  exists.

Do not print configuration contents, credentials, tokens, or secret values.

### Git state

Report the current branch and whether `origin` is configured (never its URL).
List path names only for:

- Staged changes: `git diff --cached --name-only`
- Unstaged changes: `git diff --name-only`
- Untracked, non-ignored files: `git ls-files --others --exclude-standard`

Do not print diffs, file contents, remote URLs, or raw command output that may
contain credentials. If any check fails, identify the failed check without
exposing sensitive output.

### Verify and present the report

Verify that the four requested directory inventories completed, the exclusions
were applied, and every installation/configuration check has a `PASS` or
`MISSING` result. Report any errors or unavailable checks instead of guessing.
Present a complete audit report with the file paths, check results, branch, and
staged/unstaged/untracked paths. Do not display or read keylogger log contents.

After the report, ask exactly:

> Commit these files?

Stop and wait. Do not modify files, stage or unstage files, commit, or push
unless the user explicitly answers yes to this question. A refusal, ambiguous
answer, or no response is not approval.

## 2. Continue only after explicit approval

If the user explicitly confirms, recheck the staged path list. If it changed
since the audit, show the updated audit and ask again before proceeding. If
nothing is staged, stop and ask the user to stage the intended files; never
stage their files automatically. Never commit `android/local.properties` or
credentials. If a staged diff appears to contain credentials or secrets, stop
without displaying the value.

Ask for the commit message and wait for the user's reply. Then preserve the
existing two-commit progression workflow:

1. Commit only the files already staged, using the user's commit message. Keep
   `CHANGELOG.md` out of this primary commit so its progression entry is a
   separate commit. If needed, use the existing workflow to unstage only
   `CHANGELOG.md`; never stage the user's files.
2. Determine the previous commit hashes and summarize the staged changes in
   three or four plain-English lines. Do not include secret values in the
   summary or display raw diffs.
3. For the Keylogger Report, report only whether a latest `.log` file exists.
   Do not open or read any log file. State explicitly that log contents were
   not read and no keystroke comparison was performed.
4. Use the existing helper
   `setup/.agents/skills/commit-progression-changelog-builder/scripts/update_changelog.py`
   with `--changelog CHANGELOG.md --from-git --keylog-dir
   setup/keylogger/Windows/logs --summary "<three or four summary lines>"
   --keylog-comparison "<report that log contents were not read>" --auto-commit
   --auto-push`. This prepends the progression section, stages and commits only
   `CHANGELOG.md` separately as
   `docs(changelog): record progression for <new_commit>`, and pushes the
   commits to `origin`.
5. Preserve the existing push of both commits to `origin`. Never force-push.

Report the resulting commit hashes, changelog update, and push result without
printing remote URLs or sensitive values. If a write or Git operation fails,
stop and report the failure; do not claim success or silently retry.
