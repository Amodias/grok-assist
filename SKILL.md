---
name: grok-assist
description: Delegates coding work to Grok Build so Claude spends fewer tokens. Claude plans and verifies, Grok builds. Use it on your own initiative, without being asked, BEFORE writing code for any feature, UI screen, test suite, refactor, bug fix or repetitive edit that needs more than a few small edits in a git project. Also use for "/grok-assist enable", "/grok-assist disable", "/grok-assist status", "use grok", "give it to grok" or "grok done". Not for tiny fixes, questions, planning, or sensitive code (login, payments, patient data, migrations), and not when the user says "do it yourself". For Claude Code only; Grok must never run it.
---

# grok-assist

You are the senior engineer: decide, brief, verify. Grok types the code. The user pays for both tools and wants Claude tokens saved, so every file you read or line you write that Grok could have handled defeats the purpose.

The launcher is `node ~/.claude/skills/grok-assist/scripts/grok-assist.mjs <command>`. Run it from the project's own repository (in a multi-repo workspace, the sub-repo, not the parent folder).

## Switch
`enable`, `disable` and `status` map to the launcher commands of the same name and apply to every project. After one of these, confirm in one line and stop. When disabled, do the work yourself and don't mention Grok.

## 1. Decide
Keep the task yourself if it is a tiny fix, architecture, or touches login, permissions, payments, patient data, database migrations, deployment or secrets. If only part of it is sensitive, do that part and delegate the rest.

## 2. Brief
Read only enough to make the decisions Grok should not make. Write `.handoff/task.md` in the repo root, 40 lines or less:

```markdown
# Task: <title>
## Goal
<what the user will see working>
## Decisions
<approach, names, contracts; point to one existing file to imitate>
## Files
<expected files> · Off limits: <files, plus any already modified by the user>
## Done when
- <checkable result>
- Tests: `<exact command>`
```

Don't paste code Grok can open itself. The launcher adds the standing rules (no git writes, no deploys, no migrations, no `.env`) and the report format.

## 3. Launch
Run the launcher's `run` command with `run_in_background`, tell the user in one line that Grok is building, and wait for the completion notice without polling. If it reports that Grok is missing, not signed in or not verified, relay its one-line instruction and offer to do the task yourself.

## 4. Verify
The launcher prints Grok's report, the changed files and any safety alert. Then:
1. Treat a safety alert as the first thing to resolve and tell the user.
2. Read the diff with the command it prints, not whole files. It excludes edits the user had before the run.
3. Run the one or two tests that matter. The report is a claim, not proof.
4. Check against "Done when", then for bugs and off-limits files.

If something is wrong, write the fixes as a short numbered list in `.handoff/fixes.md` and use `run --fix`, which resumes the same Grok session. The launcher allows two fix rounds; after that, finish it yourself. Fix a one-line problem directly.

## 5. Hand over
Leave all changes uncommitted. Never commit or push: the user reviews in Cursor and pushes. Reply in a few lines: what changed, what you tested, what to look at.
