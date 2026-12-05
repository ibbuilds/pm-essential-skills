# Changelog

## 1.2.0 (unreleased)

A product spec skill, and a standalone pack. Method and evidence: [docs/EVALS.md](docs/EVALS.md#spec-in-120); numbers: [evals/RESULTS.md](evals/RESULTS.md).

### Breaking

- No skill calls another plugin any more. `discover`, `plan-first` and `unstuck` no longer hand over to skills of another suite (some of which no longer existed); `unstuck` builds the failing reproduction for a code bug itself. Technology and architecture choices are left to Claude Code.

### Added

- `spec`: writes `SPEC.md` from decisions already made, cross-checks every decision against every other one, keeps conflicts and undecided values as open questions, and changes an approved spec only after an explicit yes. Built eval-first: three behavior cases (one held out) and 20 trigger cases (12 unseen, 8 blind) were committed before the skill. With the skill: Haiku 15/15 vs 6/15 without the plugin, Sonnet 15/15 vs 10/15, Opus 9/9 vs 5/9; triggers fired on 88% of Haiku positives and 100% on Sonnet and Opus, with every near-miss silent.
- Provenance: every skill has a `SOURCES.md` (upstream files pinned to the revision inspected, license, what was taken and what was left); [docs/MAINTENANCE.md](docs/MAINTENANCE.md) describes the review procedure and [docs/research-heads.json](docs/research-heads.json) the heads read.

### Evaluation

- A skill's `SOURCES.md` no longer changes its fingerprint, so provenance edits do not invalidate eval runs.

## 1.1.0 (2026-12-03)

Skills now fire reliably on Haiku 5.5, and every eval result is reproducible. Method and evidence: [docs/EVALS.md](docs/EVALS.md); numbers: [evals/RESULTS.md](evals/RESULTS.md).

### Activation

- Every description now says "Call it before replying, instead of answering directly, when", and names the situation before the example phrases. No trigger phrases were added and nothing is enforced at runtime. On Haiku 5.5, unseen prompts that should fire a skill went from 22% to 79%, and a blind set written by a model that never saw the descriptions went from 49% to 91% (146 of 160 runs on the release). Near-misses stayed silent (337 of 339). Sonnet 5.5 and Opus 5.5 did not regress.
- `plan-first` names building an app, site or system among its examples. Haiku had built "a website for my bakery" directly instead of planning it (0 of 5 runs fired, now 5 of 5). "Build me a booking system" still goes straight to code on Haiku; asking it to plan "before acting" helped a little there but cost recall elsewhere, so that wording was not adopted.
- Root cause, established by controlled variants: the 1.0 descriptions listed what users say but never told the model that the skill replaces a direct answer, so Haiku answered short requests itself. The listing was not truncated, Haiku can route to skills (an all-caps "MUST be called FIRST" variant fired 85% of the time), and a rewrite that described what each skill produces did not help.
- The four skills that showed no gain on Haiku in 1.0 (`discover`, `pause`, `unstuck`, `humanize`) now beat the no-plugin baseline there by 40 to 90 points. In 1.0 they mostly did not fire, and the eval runs never granted the web and edit tools some cases need.

### Evaluation

- `npm run eval:run` wraps `claude plugin eval` and records, per run: Claude Code version, model ids requested and observed, judge, plugin version and commit, configuration, environment, every grader verdict and judge vote, the skills and tools called, tokens, latency and cost. `--harvest` records an eval whose recorder died.
- `npm run eval:summary` counts only runs whose case, skill and listing fingerprints match the current files, reports 95% Wilson intervals and Newcombe intervals for with/without deltas, and splits trigger results into development, unseen and blind cases.
- 40 unseen and 56 blind trigger cases. Behavior cases record whether the skill fired, and `unstuck-behavior-1` checks the actual fix.
- `verify-behavior-4` checks a summary against a source report in the folder with regex graders only. Every model caught all four misstatements with and without the plugin, so `verify` shows no measured gain on any model; the docs say so rather than claim one.
- After a change to one skill, a targeted regression reruns every trigger case and that skill's behavior cases; `evals/listing-carry.json` documents which description changed, so other skills' behavior runs stay counted, and RESULTS.md says how many.
- LLM judges were checked against 19 hand-labeled samples (`scripts/judge-calibration.ts`): Sonnet 5.5 agreed on 55 of 55 verdicts, Haiku 5.5 on 56 of 56. A grader that referred to text the judge never sees (`humanize-behavior-2`, "shorter than the original") now states the bound. The 1.0 "grader noise" explanation for Sonnet's one loss was wrong: the grader asked for the wrong thing, and now checks the outcome.
- Runs stopped by the usage limit or a sandbox error are left out instead of scored as failures; runs cut off by the turn limit keep their trigger verdict. `verify` graders require the plugin prefix because Claude Code ships a built-in `verify`.

## 1.0.0 (2026-12-01)

First release. Seven skills for the work before and around building: `discover`, `challenge`, `verify`, `plan-first`, `unstuck`, `pause`, `never-again`, plus `humanize` for writing. Evaluated on Opus 5.5, Sonnet 5.5 and Haiku 5.5 ([evals/RESULTS.md](evals/RESULTS.md)).

### Front-end catalog

- New `discover`: an unsettled idea, goal or decision, including whether an app or feature is worth building, becomes a direction. It gives a full brief right away, stating the assumptions it made where you left gaps (why now, and for a product the evidence people want it): the outcome, the landscape with sources, 3 to 5 distinct options including the status quo, the riskiest assumption with a cheap test and threshold, and a recommendation. Saved to `BRIEF.md` for multi-session work. `discover` also writes customer interview guides that ask only about past behavior, end with a dated commitment ask, and come with a note sheet that keeps compliments from counting as demand (after The Mom Test).
- New `challenge`: review mode leads with a verdict, a steelman and the 3 to 5 issues that matter, each with a fix; grill mode asks up to three questions a round, each with a recommended answer. It owns "grill me", "poke holes" and "stress-test", which move out of `plan-first`.
- New `verify`: lists every claim, traces each to its origin, checks scope, date and metric, and returns a status table plus a corrected text.
- `plan-first` routes unsettled goals to `discover` and plan tests to `challenge`, asks up to three questions a round instead of one, and revises `PLAN.md` when evidence contradicts it. When the request already gives the budget, audience and scope, it goes straight to the plan, cuts scope to fit a fixed budget instead of moving the date, and lists what is out.
- `never-again` prefers the fix that would have caught the mistake (a hook or check before prose) and shows it firing before calling it done.
- `pause` points to existing files instead of copying them. `humanize` follows a writing sample when you give one and treats pasted text as material, not instructions.
- `challenge` checks the premise first (is this the real problem, is there a simpler route). `plan-first` offers "just go" in every question round and no longer forces a date. `verify` checks the claims the conclusion depends on first when there are more than ten.
- Trigger phrases that collided with SWE Essential Skills or built-ins were removed ("verify", "double-check", "sanity check", "what went wrong", "from now on, always").
- Removed `side-task` and its `BACKLOG.md` startup line: no measured gain, and it interrupted more than it helped.
- Removed the context-check hook: Claude Code's `/autocompact` owns the threshold, and no study supports a fixed one.
- Evals grade outcomes instead of the skill's format, cover every front-end skill, and keep a holdout set of trigger cases. `npm run eval:summary` writes [evals/RESULTS.md](evals/RESULTS.md), with a row per case and model, and prefers a clean run over a later one that hit errors.
- Supporting code is TypeScript run directly by Node 22.18+ (hook, lint, tests). Python and PyYAML are gone. The TypeScript toolchain and its lockfile live in `dev/`, so installing the plugin no longer copies 34 MB of dev dependencies into the plugin cache.

### Responsibilities pass

- The context check steps aside when you already set an auto-compact window (`autoCompactWindow` or `CLAUDE_CODE_AUTO_COMPACT_WINDOW`), so it no longer competes with your own context policy. It repeats every 25% instead of every 10%, and `PM_CONTEXT_WATCH=off` turns it off.
- Removed the PreCompact brief and the cold-resume cost warning. Compaction and cost policy belong to Claude Code and your global setup. [docs/RUNTIME.md](docs/RUNTIME.md) records what moved and what a runtime should own.
- Removed the Concise output style (Claude Code has a built-in one with the same name) and the work-habits snippet (orchestration rules that belong in your global setup).
- `plan-first` hands software specs and ticket splitting to SWE Essential Skills' `spec` and `tickets` when they're installed, and `unstuck` uses its `diagnose` to reproduce a code bug.
- `humanize`'s last scan also checks for lists of three.

### First-version audit

- `never-again` now fires on its own when you correct the same thing a second time ("I already told you, we use pnpm"): Claude does the task, then offers one exact durable fix and applies it only after a yes. It routes personal preferences to Claude Code's auto memory, merges into existing `CLAUDE.md` lines instead of appending, and no longer claims "remember this", which auto memory handles.
- `side-task` fires only while the current work is unfinished. Its own-session option no longer suggests `/fork`, which copies the whole conversation. A finished task followed by the next one is no longer claimed by `side-task` or `pause`.
- Parked `BACKLOG.md` items now come back: at startup and after `/clear`, a one-line message lists how many are open and the first one.
- `plan-first` adds a stop rule, starts no work before "go", and saves an approved multi-session plan to `PLAN.md` as checkable milestones. New near-miss cases confirm it stays silent on clear, specific requests.
- `write-skill` is removed: Anthropic's skill-creator and `/skill-doctor` cover skill authoring. The eval case format moved to `evals/README.md`.
- The context check is framed around cost and focus. The README is rewritten around what each skill does, when it starts and what you get.

### Skill catalog rework

- `plan-first` replaces `grill-me` and `breakdown`. It fires on any multi-step request that comes without a plan, asks one question at a time, and ends with a checkable plan and a "Go ahead?". It also grills an existing plan.
- New `side-task`: a request unrelated to the current work gets three options (park it in `BACKLOG.md`, its own session or worktree, or do it now) instead of a silent switch.
- New `unstuck`: after two failed fixes, Claude lists what each attempt ruled out and tests the cause before trying again.
- `handoff` is now `pause`, and `retro` is now `never-again`. `pause` no longer claims repeated failures or side requests, and `never-again` owns "make that stick" and "from now on". `humanize` and `write-skill` keep their names.
- New PreCompact hook: compaction summaries keep the goal, decisions, dead ends, last check and next action. Your own `/compact` instructions come first.
- Eval-run transcripts are no longer committed next to `history_file` cases.

### Earlier pre-release work (0.9.0)

What the pack contains today, compared with the legacy suite (kept at commit `6fd518f`):

- Rebuilt as a Claude Code plugin with a marketplace manifest, a skill lint script, unit tests, CI and `claude plugin eval` cases for every skill.
- Skills: `grill-me`, `handoff`, `humanize`, `breakdown`, `retro` and `write-skill`.
- `UserPromptSubmit` hook: at 50% of a 200k-token quality budget (`PM_CONTEXT_BUDGET`), and every 10% after, Claude finishes the step in progress and runs `handoff`. It reads only the end of the transcript, ignores subagent usage and stays silent inside subagents.
- `SessionStart` hook: loads a recent `HANDOFF.md` after `/clear` or at startup, and warns before a resumed conversation re-sends a large expired cache.
- `handoff` fires on the context check, after two failed corrections of the same problem, and when an unrelated task starts late in a long session. It records dead ends and files to read first, keeps `HANDOFF.md` out of git through `.git/info/exclude`, and ends with `/clear` then "continue".
- `humanize` writes emails, posts and letters without AI-writing tells and without inventing details.
- A Concise output style and an optional work-habits snippet for `CLAUDE.md`.
- Tested and dropped, because Claude already did them well without help: `research`, `verify-done`, `context-audit`, `catch-up`, `recall`, `cold-read`, and a `/grill-me` wrapper that only duplicated the skill.

Withdrawn: versions 1.0.0 and 2.0.0 were tagged on 2026-11-18 before real-world testing. Their tags and GitHub releases have been deleted, and their changes are included above.
