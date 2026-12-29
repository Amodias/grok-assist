# grok-assist

A Claude Code skill that delegates coding work to Grok Build. Claude plans and verifies, Grok writes the code, and Claude spends fewer tokens.

## How it works

1. Claude writes a short brief in `.handoff/task.md`.
2. The launcher runs Grok on it, in your repository.
3. Claude reads the report and the diff, runs the tests that matter, and can send Grok up to two rounds of fixes.
4. All changes stay uncommitted for you to review.

## Requirements

- Claude Code
- Node.js and Git
- Grok Build, installed and signed in (run `grok` once)

## Install

Clone into your Claude Code skills folder.

macOS or Linux:

```sh
git clone https://github.com/Amodias/grok-assist.git ~/.claude/skills/grok-assist
```

Windows PowerShell:

```powershell
git clone https://github.com/Amodias/grok-assist.git "$HOME\.claude\skills\grok-assist"
```

Then check the safety blocks. The skill refuses to run until this passes:

```sh
node ~/.claude/skills/grok-assist/scripts/grok-assist.mjs selftest
```

## Use

Claude uses the skill on its own for larger coding tasks. You can also say "use grok", or:

- `/grok-assist enable`
- `/grok-assist disable`
- `/grok-assist status`

A run stops after 30 minutes. Set `GROK_ASSIST_TIMEOUT_MIN` to change that.

## Safety

Grok runs with `--always-approve`, so it does not ask before acting. To limit that, the launcher installs a hook at `~/.grok/hooks/grok-assist.json` that is active only during grok-assist runs. It blocks common forms of:

- git write commands such as commit, push and reset
- deploy, publish and remote commands
- database migrations
- access to `.env` files

The hook matches patterns; it is not a sandbox. Review the diff before you commit.

This is an unofficial project, not affiliated with xAI or Anthropic.
