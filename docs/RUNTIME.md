# Boundaries: runtime, skills, built-ins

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

## Which skill owns what

PM Essential Skills is standalone: no skill calls or depends on another plugin. Work outside these skills (technology and architecture choices, code changes, reviews) is left to Claude Code itself.

| Situation | Owner |
| --- | --- |
| Unsettled idea, goal or decision, including whether an app or feature is worth building (business, product, career, money, strategy) | `discover` |
| Settled goal that needs steps and a finish line | `plan-first` |
| What a chosen feature or product does, written down: spec, PRD, requirements, acceptance criteria, or a change to an agreed spec | `spec` |
| Testing an idea, plan, decision, conclusion or draft; "grill me" | `challenge` |
| Checking facts, statistics, quotes or the user's research | `verify` |
| Same problem survives two fixes | `unstuck` |
| Handoffs, repeated corrections, writing that sounds human | `pause`, `never-again`, `humanize` |
| Technology, architecture, data model or API design ("Postgres or MySQL?") | None: engineering work, after the spec is approved |

1.2.0 removed every call to another plugin's skills. The earlier ones pointed at skills that no longer existed or made a step depend on another pack being installed. Product specs live in `spec` because Haiku, without a skill, missed conflicting decisions in an approved plan ([EVALS.md](EVALS.md#spec-in-120)); the spec stays functional and names no technology.

Phrases this pack leaves alone to avoid double triggers: "verify it" and "make sure it works" (finished code or config), "what went wrong in prod" (incidents), "from now on, always" (Claude Code settings and auto memory), code review (`/code-review`).

## Built-ins this pack leaves alone

Plan mode, the task list, auto memory ("remember this"), `/btw` for side questions, `/recap`, `/rewind`, `/compact` and `/autocompact`, worktrees (`claude -w`), and Anthropic's skill-creator and `/skill-doctor`.
