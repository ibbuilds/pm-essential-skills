# Boundaries: runtime, SWE Essential Skills, built-ins

PM Essential Skills teaches Claude ways of working. It ships one hook, and only because that hook makes one of its skills work: loading `HANDOFF.md` into a fresh session for `pause`. Everything about session cost and context policy belongs to Claude Code or the user's global setup.

## Removed hooks and features

| Removed | What it did | Why it left | Where it belongs |
| --- | --- | --- | --- |
| Context check (UserPromptSubmit) | Asked Claude to run `pause` at 50% of a 200k-token budget | No study supports a fixed threshold; Claude Code's `autoCompactWindow` and `/autocompact` set the point per user and model | Claude Code settings or the user's runtime |
| Parked-items line (SessionStart) | Listed open `BACKLOG.md` items at startup | Belonged to the removed `side-task` skill | None |
| PreCompact brief | Told compaction what to keep | Claude Code's compaction already writes a structured summary, and the brief stacked on the user's own | The runtime's compaction brief |
| Cold-resume warning | Warned before re-sending an expired cache | Cost telemetry that drives no skill; `/usage` shows cache state | The runtime |
| Concise output style, work-habits snippet | Reply style and orchestration rules | Built-in Concise style; orchestration is global configuration | Built-ins, global `CLAUDE.md` |

## Kept hook

**SessionStart (`hooks/session-start.ts`, `startup` and `clear`).** Loads a `HANDOFF.md` written in the last 72 hours (`PM_HANDOFF_MAX_AGE_HOURS`) and lists commits made after it, so the fresh session re-checks state before relying on it. It needs Node.js 22.18 or later and stays silent without it.

## Boundary with SWE Essential Skills

| Situation | Owner |
| --- | --- |
| Unsettled idea, goal or decision, including whether an app or feature is worth building (business, product, career, money, strategy) | `discover` |
| Technology choice ("Postgres or MySQL?", "which queue?") | `swe-essential-skills:decide` |
| Details of a software feature the user has chosen to build, spec or PRD | `swe-essential-skills:spec` (`discover` and `plan-first` hand over when it is installed) |
| Settled goal that needs steps and a finish line | `plan-first` |
| Splitting a spec into tickets | `swe-essential-skills:tickets` |
| Testing an idea, plan, decision, conclusion or draft; "grill me" | `challenge` |
| Checking facts, statistics, quotes or the user's research | `verify` |
| Same problem survives two fixes | `unstuck` (calls `swe-essential-skills:diagnose` for a code bug) |
| Code or config change is finished | `swe-essential-skills:done` |
| Handoffs, repeated corrections, writing that sounds human | `pause`, `never-again`, `humanize` |

Every hand-off to the other pack is conditional ("when the Skill tool lists ..."), so both packs work alone. Two lines on the SWE side are out of date: its `spec` description claims "help me figure out what to build", which is `discover`'s job, and sends plan stress-tests to `pm-essential-skills:plan-first` instead of `pm-essential-skills:challenge`.

Phrases this pack leaves to others to avoid double triggers: "verify it" and "make sure it works" (SWE `done`), "what went wrong in prod" (SWE `incident`), "from now on, always" (Claude Code settings and auto memory), code review (`/code-review`).

## Built-ins this pack leaves alone

Plan mode, the task list, auto memory ("remember this"), `/btw` for side questions, `/recap`, `/rewind`, `/compact` and `/autocompact`, worktrees (`claude -w`), and Anthropic's skill-creator and `/skill-doctor`.
