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
| Settled goal that needs steps and a finish line | `plan-first` |
| What a chosen feature or product does, written down: spec, PRD, requirements, acceptance criteria, or a change to an agreed spec | `spec` |
| Technology, architecture, data model or API design ("Postgres or MySQL?", "which queue?") | `swe-essential-skills:architecture` (`spec` and `discover` hand over when it is installed) |
| Splitting a spec into tickets | `swe-essential-skills:tickets` |
| Testing an idea, plan, decision, conclusion or draft; "grill me" | `challenge` |
| Checking facts, statistics, quotes or the user's research | `verify` |
| Same problem survives two fixes | `unstuck` (calls `swe-essential-skills:diagnose` for a code bug) |
| Code or config change is finished | `swe-essential-skills:done` |
| Handoffs, repeated corrections, writing that sounds human | `pause`, `never-again`, `humanize` |

Every hand-off to the other pack is conditional ("when the Skill tool lists ..."), so both packs work alone. Checked against SWE Essential Skills 2.0.0 (ad5dde3): its `spec` and `decide` skills no longer exist (`architecture` absorbed `decide`; `spec` was removed after Claude did as well without it on Opus and Haiku in SWE's code-feature cases), and its README assigns specs, product discovery and strategy to this pack. Product specs live here because Haiku, without a skill, missed conflicting decisions in an approved plan ([EVALS.md](EVALS.md#spec-in-120)); the spec stays functional, and technology choices remain with SWE.

Phrases this pack leaves to others to avoid double triggers: "verify it" and "make sure it works" (SWE `done`), "what went wrong in prod" (SWE `operations`), "from now on, always" (Claude Code settings and auto memory), code review (`/code-review`).

## Built-ins this pack leaves alone

Plan mode, the task list, auto memory ("remember this"), `/btw` for side questions, `/recap`, `/rewind`, `/compact` and `/autocompact`, worktrees (`claude -w`), and Anthropic's skill-creator and `/skill-doctor`.
