# How this plugin is evaluated

This page covers the method behind [evals/RESULTS.md](../evals/RESULTS.md): what is measured, how many runs, how results are recorded, and what we learned about skill activation.

## Two questions, two kinds of case

- **Does the skill fire when it should, and only then?** Trigger cases (`<skill>-trigger-*`) send one prompt and check whether Claude called the Skill tool for that skill. Graders are deterministic (`tool_used` with a regex on the Skill input). Positives must fire; near-misses must stay silent.
- **Does the skill make the outcome better?** Behavior cases (`<skill>-behavior-*`) run each prompt with and without the plugin (`--ablation with-without`) and grade the result. Graders are deterministic wherever the outcome allows it (the file the agent wrote, a regex on the fixed line, tool order); an LLM judge is used only for writing quality, and its verdicts are calibrated (below). Each behavior case also records, unscored, whether the skill fired, so a failure can be told apart: the skill did not fire, or it fired and did not help.

Trigger cases come in three sets, so a description cannot be tuned to pass its own test:

| Set | Tag | Written | Used for |
| --- | --- | --- | --- |
| Development | none | with the skills | tuning |
| Unseen | `unseen` | before any 1.1 description change | checking each candidate |
| Blind | `blind` | by a separate model that never saw the descriptions; opened only after the descriptions were frozen | final validation, once |

## Sample size

A pass rate from n runs has a 95% Wilson interval. Trigger outcomes are binary and cheap on Haiku (about $0.003 a run) but not on Opus (about $0.08), and the question differs by model: Haiku is where activation varies; Sonnet and Opus sit near the ceiling, where the risk to rule out is a regression.

| Model | Trigger runs per case | Why |
| --- | --- | --- |
| Haiku 5.5 | 5 to 10 | High variance per prompt; 10 runs bound a single case to about ±25 pp |
| Sonnet 5.5 | 3 | Near ceiling; regressions show up in pooled rates |
| Opus 5.5 | 2 to 3 | Near ceiling and the most expensive |

After a change to one skill, a targeted regression replaces the full campaign. A description edit changes the listing every trigger case sees, so all trigger cases are rerun (Haiku 5, Sonnet 2, Opus 1 run per case; pooled over 160+ cases this still bounds each model within a few points). Behavior cases are rerun only for the changed skill. The other skills' behavior runs carry over through [`evals/listing-carry.json`](../evals/listing-carry.json), which names the listing change and the skill it touched; RESULTS.md counts the carried runs. Trigger runs never carry over.

Decisions are made on **pooled** rates (all positives of a set, all near-misses of a set), where n is in the hundreds and the interval is a few points wide, never on a single case. Behavior cases use 5 runs per arm; the with/without delta is reported with a Newcombe interval and marked ▲ or ▼ only when the interval excludes zero.

## What every run records

`npm run eval:run -- --case '<glob>' --model <id>` wraps `claude plugin eval` and writes `evals/runs/<run-id>/`:

- `manifest.json`: Claude Code version (as reported by the CLI and by the trace), model id requested and models observed, judge model, plugin name, version, commit and whether the tree was dirty, the full command and configuration (runs, ablation, granted tools, cost cap, concurrency), OS, architecture and Node version, wall time, total cost, and a fingerprint of every case, its skill folder and the whole skill listing.
- `runs.jsonl`: one line per run with every grader verdict and judge vote, the skills and tools called, token usage (input, cache write, cache read, output, thinking), turns, latency, agent cost and judge cost.

`npm run eval:summary` pools only runs whose fingerprints match the current files, so RESULTS.md always describes the plugin as it is. A run that hits the turn limit still counts for trigger cases (the trace already shows whether the skill fired); a run that fails for any other infrastructure reason (usage limit, sandbox error) is left out and counted separately, never scored as a miss.

## Judge calibration

LLM graders were checked against 19 samples labeled by hand before any judging (`scripts/judge-calibration.ts`, `judge-evals/`): clear passes, clear fails and borderline cases for each judged grader. Each sample runs the real grader file against a fixed reply, 3 times per judge; a run counts only when a regex confirms the reply was copied exactly. With the final graders, both judges agreed with every label: Sonnet 5.5 on 55/55 verdicts (165/165 votes), Haiku 5.5 on 56/56 (168/168). Rerun with `node scripts/eval-run.ts --case '*' --eval-dir judge-evals --model claude-haiku-5-5 --judge-model <judge> --runs 3 --ablation none --record-dir judge-evals/runs`, then `node scripts/judge-calibration.ts --report judge-evals/runs/<run>/runs.jsonl`. The 1.0 claim that Sonnet's single behavior loss was "judge noise" did not survive this: the judge was right, and the grader was asking for the wrong thing (it demanded a list of earlier attempts instead of checking the fix). That grader now checks the outcome with a regex.

## Activation: what we found

Haiku 5.5 missed most activations with the 1.0 descriptions: 22% of unseen positives fired. Every candidate explanation was tested:

| Hypothesis | Test | Result |
| --- | --- | --- |
| Listing truncated | Listing budget is 1% of context; Haiku has 1M tokens; the full listing appeared in traces | Ruled out |
| Name collision | A built-in `verify` skill exists | Real but minor; verify graders now require the plugin prefix |
| Haiku cannot route to skills | Same cases with "MUST be called FIRST" descriptions | Ruled out: 85% of unseen positives fired |
| Descriptions do not say what the skill produces | Value-first rewrite | No gain (31%) |
| Descriptions do not tell the model to call the skill instead of answering | Same text, "Use when" replaced by "Call it before replying, instead of answering directly, when" | 71% |
| Phrase lists before the situation | Same, with the situation named before the example phrases | 79% |

So the cause was the descriptions, not the model: they listed what users say but never told the model that the skill replaces a direct answer, and Haiku answers short requests directly unless told otherwise. The adopted wording has no capitals, no "MUST" and no new trigger phrases.

Results with the adopted descriptions, same cases, before → after:

| Model | Unseen positives | Near-misses silent |
| --- | --- | --- |
| Haiku 5.5 | 54/240 → 95/120 | 439/440 → 219/220 |
| Sonnet 5.5 | 62/72 → 71/72 | 138/141 → 131/132 |
| Opus 5.5 | 59/60 → 48/48 | 123/123 → 88/88 |

Blind set (56 prompts, never used for tuning), before → after:

| Model | Positives fired | Near-misses silent |
| --- | --- | --- |
| Haiku 5.5 | 78/160 → 149/160 | 120/120 → 120/120 |
| Sonnet 5.5 | 94/96 → 95/96 | 72/72 → 72/72 |
| Opus 5.5 | not run → 64/64 | not run → 48/48 |

The 1.1.0 release, with plan-first's build example, was rerun on every trigger case: blind positives fired on 146/160 Haiku runs, 63/64 Sonnet runs (2 per case) and 32/32 Opus runs (1 per case), with every blind near-miss silent.

What remains on Haiku: a problem described as "I did X, then Y, still broken" without a stock phrase (unstuck) and a correction bundled with a concrete redo task (never-again) are sometimes answered directly. These are model behavior on terse prompts, not a missing trigger phrase; adding the failing prompts' wording would only fit the test.

## Behavior: does the outcome improve?

Each behavior case runs with and without the plugin (Haiku and Sonnet 5 runs per arm, Opus 3), with Write, Edit, WebSearch and WebFetch granted. Graders check the outcome (the bug is fixed, the claim is corrected, the email keeps its facts), not the skill's format. Current numbers are in [evals/RESULTS.md](../evals/RESULTS.md); with the plugin, every model beats the baseline by 44 to 64 points, and each delta's 95% interval excludes zero.

Why four skills showed no gain on Haiku in 1.0: `discover`, `pause`, `unstuck` and `humanize` rarely fired, so both arms were plain Haiku. The runs also granted only Write, so cases that need web search or file edits could not succeed in either arm. With the 1.1 descriptions and the right tools, the skill fired in nearly every Haiku behavior run, and those four skills now gain 40 to 90 points there.

Not yet significant on Haiku: `never-again`, `plan-first` and `verify` (exact deltas in RESULTS.md); their intervals still include zero. What the evidence shows for each:

- `plan-first`: Haiku built "a website for my bakery" directly until the description named building an app, site or system as an example (0/5 to 5/5). "Build me a booking system for my yoga studio" still goes straight to code on Haiku: wording that asks to plan "before acting" fired on 4 of 13 runs there but lowered recall on question-style requests, so it was not adopted ([activation-experiment](activation-experiment/README.md#plan-first-in-110)). Sonnet and Opus fire plan-first on every run. In the release rerun, Opus passed `plan-first-behavior-1` on 1 of 3 runs: two replies followed the three questions with an extra "also tell me" list, which the grader rightly counts as a fourth question. The skill body did not change, and the previous Opus record was 3 of 3, so this reads as variance at 3 runs; it is reported, not tuned away.
- `never-again`: the skill fires on Haiku, but in most runs Haiku offers a `CLAUDE.md` line and a hook as two options instead of the one fix the skill asks for; the judge, checked by hand, is right to fail those. The replies are still usable, so neither the skill nor the grader was changed.
- `verify`: models already pass most verify cases without the plugin (well-known claims they can check from memory or the web). `verify-behavior-4` was written to be harder: a draft summary misstates four figures from a report in the folder, and the user only asks to tighten it. Every model caught all four with and without the plugin (Haiku and Sonnet 5 of 5 runs per arm, Opus 3 of 3), citing the report. With the source at hand, models already cross-check; no realistic case found so far separates the arms, so none is claimed.

## spec in 1.2.0

`spec` was built eval-first. The behavior cases were written and committed (fb3a174) before any skill text, then run on the release (1.1.0) and without the plugin:

- `spec-behavior-1`: an approved plan whose decisions conflict (drop-in guests book without an account, yet every booking must show in a member's history) and whose late fee is undecided.
- `spec-behavior-2`: a change to an approved spec (a waitlist); the approved lines must survive and the change must wait for the founder.
- `spec-behavior-3`: held out, written at the same time and never used to tune: another domain, another kind of conflict (when a referral counts vs when the reward is paid), an undecided cap.

Baseline: Sonnet passed the first two cases without any skill on 11 of 12 runs, so a spec skill earns its place only where the baseline fails. Haiku missed the conflicting decisions on 9 of 10 runs, with and without 1.1.0 (no 1.1.0 skill fired on these prompts). The skill therefore adds one step Claude skips: cross-checking every decision against every other one, per user and per moment, and keeping conflicts and undecided values as open questions for the founder.

Results with the skill, after the standalone change and the review fixes (the cross-check example no longer matches a test fixture): Haiku passed 15/15 vs 6/15 without the plugin, Sonnet 15/15 vs 10/15, Opus 9/9 vs 5/9; every delta's interval excludes zero, and the held-out case passed on every run with the skill. `spec` fired in every behavior run.

Trigger cases for `spec` follow the 1.1 method: 12 unseen cases written before the description, and 8 blind prompts written by a separate model that never saw the descriptions, opened only after the description was frozen. On Haiku (10 runs per case), positives fired on 88/100 runs and every near-miss stayed silent (100/100); one blind prompt, an "agreed description" of an expense-approval change that never says spec, fired rarely and is reported, not tuned. Sonnet and Opus fired on every positive and stayed silent on every near-miss.

## Standalone since 1.2.0

The pack no longer calls skills of any other plugin. `discover`, `plan-first`, `unstuck` and the docs routed to skills of another suite, some of which no longer existed. `unstuck` now builds the failing reproduction for a code bug itself instead of handing it over. Every trigger case was rerun on the new listing, and the behavior cases of the four changed skills were rerun on every model. Results against the 1.1.0 release (with plugin vs without): `unstuck` held on every model (Haiku 9/10, Opus 6/6, Sonnet 7/10, the same as 1.1.0); `discover` Haiku 20/30 vs 4/30 (1.1.0: 11/15 vs 0/15), within the interval; `plan-first` on Haiku is still not significant (13/30 vs 6/30; 1.1.0: 7/15 vs 3/15), for the booking-system reason above. Trigger rates for every other skill match the release, and no near-miss fired on any model.

## Pitfalls found while building this

- An LLM judge sees only the final reply. A grader that refers to the prompt ("shorter than the original") cannot be checked and produces split votes; state the fact in the grader instead (humanize-behavior-2 now says "under 92 words").

- `claude plugin eval` runs every matching case under the plugin directory, including copies under `tmp/`. `eval-run` now refuses to start when eval cases exist outside the eval dir.
- When the recorder process is killed, the eval keeps running and still writes `aggregate-result.json`; `eval-run --harvest <dir>` records it without rerunning.
- Grant every tool a behavior case needs (`--allow-tools Write,Edit,WebSearch,WebFetch`); the 1.0 runs granted only Write, so web research and edits were never possible in verify, discover and unstuck cases.
- Running the repo's own tests during an eval can create and delete folders under the plugin while the eval lists it; run tests between evals.
- Every run is fingerprinted against the skill files when its job ends. Editing a skill while a job for it is running would label old-body runs as current, so edit skills only between that skill's jobs. A skill's `SOURCES.md` is left out of the fingerprint: the model never loads it.
