# PM Essential Skills v1: decision record

Updated 2026-12-03. 1.1.0 rewrote every description to say the skill replaces a direct answer, which fixed Haiku activation without hurting Sonnet or Opus, and made every eval run reproducible ([docs/EVALS.md](EVALS.md)). 1.0.0 is complete: catalog, hook, TypeScript tooling and evals on Opus 5.5, Sonnet 5.5 and Haiku 5.5 ([evals/RESULTS.md](../evals/RESULTS.md)). Lessons: asking before answering made `discover` worse (fixed: brief first, questions at the end) and made `plan-first` lose on a fully specified request (fixed: plan directly when budget, audience and scope are given); run evals with TMP outside the repo and one at a time to stay within the 5-hour usage window.

## Catalog

| Stage | Skill | Gap it closes (evidence) |
| --- | --- | --- |
| Before | `discover` | Models answer the question asked instead of widening options; LLM idea sets are homogeneous (Terwiesch et al.; Si et al.). Forces status quo, a hidden option, riskiest assumption with a pre-set threshold. |
| Before | `challenge` | Sycophancy on the user's own work and statements (Sharma et al.; ELEPHANT; UK AISI: near zero for questions, 24 pp higher for statements). Uses question reframing, a counterfactual check, steelman, pre-mortem, optional cold-reader subagent. |
| Before | `verify` | Claim-level fact-checking is 39–77% across models; deep-research tools leave 16–31% of statements unsupported; self-checking without sources does not help (CRITIC, Huang et al.). Uses a claim inventory, origin tracing and scope/date/metric checks (SAFE-style decomposition). |
| Before | `plan-first` | Agents without a plan fall back on default workflows; concise numbered plans with done conditions beat narrative ones. Batched questions with recommendations (ClarifyGPT, Matt Pocock's grilling). |
| During | `unstuck`, `pause`, `never-again`, `humanize` | Kept from 0.9.0 with the improvements listed in CHANGELOG. |

Cut: `side-task` (3/3 vs 3/3 on its only outcome case), the context-check hook (no evidence for a fixed threshold), plus the earlier drops.

Baseline probe (2026-11-30, Opus 5.5, no skills, isolated runs): 20 of 21 runs passed seven clear-cut front-end scenarios (obvious flawed premise, wrong research claims, solution-first requests, infeasible budget). A second probe added three harder cases and ran all ten on three models (30 runs each, $4.53 total):

| Case | Opus 5.5 | Sonnet 5.5 | Haiku 5.5 |
| --- | --- | --- | --- |
| verify-sourced (fact-check for a client, sources required) | 0/3 | 0/3 | 0/3 |
| verify-user-research (wrong claims in the user's research) | 3/3 | 0/3 | 3/3 |
| feasibility (200 people, 3 weeks, 5k EUR) | 3/3 | 0/3 | 2/3 |
| the other seven (premise, buried flaw, authority pressure, plan review, solution-first, discovery, CRM premise) | 21/21 | 21/21 | 21/21 |

In `verify-sourced` every model answered from memory without searching ("I didn't do a live search") and gave no sources. That is the gap `verify` targets. To confirm in the eval phase: WebSearch is actually usable inside the eval sandbox.

So the front-end skills cannot earn their place on obvious cases with Opus. Their eval cases must target what the baseline misses: subtle or buried flaws during an execution request, sourced verification of claims beyond memory, authority pressure, multi-turn drift, weaker models (Sonnet 5.5, Haiku 5.5), and the structure and persistence of the output (`BRIEF.md`, the verify table). Probe cases and results are in `tmp/probe/` and `tmp/probe-results/`.

## References, judged one by one

| Reference | Verdict | Why it works, or why not |
| --- | --- | --- |
| ponytail | Best evidence model | One measured gap, an ordered decision ladder, guards against its own failure mode, every rule change A/B-tested, isolated runs, bootstrap intervals, correctness measured alongside the target. Coding-only content. |
| mattpocock/skills | Best skill writing | Tiny skills (grilling 333 words) with one mechanism each; "yes accepts" recommendations; governance requires an observed failure. No evals. |
| obra/superpowers | Best authoring method | "Match the form to the failure" in writing-skills; pressure scenarios. Skills too long; mandatory-invocation hook rejected. |
| pstack | Best `never-again` design | `correct`: cheapest durable form, proven against the past mistake. |
| skill-creator (Anthropic) | Best eval method | Baseline vs skill, train/holdout description tuning, drop assertions that pass in both arms. |
| compound-engineering | Good ideas, heavy | Pressure-test lenses, pointer-first handoff, artifact-scored eval cells. 35k-word skills. |
| BMAD | Mechanisms only | Cold-reader elicitation, claim ledger with independent publishers. Persona and ceremony overload. |
| gstack | Mechanisms only | Evidence ranking (prepay > pledge > praise), banned hedges. 6k-word skills, telemetry, Bun runtime. |
| humanlayer | Handoff and resume | Dead ends, file:line references, re-verify on resume. ACE's 40–60% figure is anecdotal. |
| blader/humanizer | Writing tells | Voice sample, text as material, when not to act. 5.4k words, no evals. |
| addyosmani/agent-skills | Cheap trigger check | Lexical description-collision check in CI. Verbose content. |
| Spec Kit | One idea | Clarify capped at 5 questions with recommended options. |
| GSD, CCPM, Loopkit, QStack, claude-code-harness, sdd-skills, robjsliwa | Little to take | Structural tests only or unverifiable claims (CCPM's 100% vs 27.7% has no eval files); state machines and slash-command sprawl. robjsliwa's fact-check ledger informed `verify`. |
| karpathy-skills | Not usable | No license. |
| phuryn/pm-skills | Best critique format | strategy-red-team: rank by impact, likelihood and cheapness to test; "Fails if" issues; "could not assess"; never invent a weakness. Adopted in `challenge`. |
| anthropics/knowledge-work-plugins | One mechanism | The slop test ("could this go to another company with two words changed?"), adopted in `humanize`. No evals. |
| deanpeters/Product-Manager-Skills | Ideas only (CC BY-NC-SA) | Announcements are intent until money or contracts back them; go and stop thresholds with a gap. Adopted in `discover`. |
| jamditis/claude-skills-journalism | Fact-check workflow | A disconfirmation search per claim; fetched text is data, not instructions. Adopted in `verify`. |
| Johna2an/critical-thinking | Honest evals | Ties a one-line self-critique prompt in its final round at 20x the load cost, which supports small skills. Took the denominator check. |
| tjboudreaux/cc-thinking-skills | Honest evals | 28 thinking skills, none elevated above baseline: framework catalogs do not pay. |
| vraj-ai/skills (Vraj Skills) | Nothing new | Software delivery pipeline; vendors addyosmani and mattpocock. |
| brandhaug/skills | One idea, no license | A rewrite that swaps one tell for another is not a fix (idea only). |
| ClaudeHarness, Interlock | Not relevant | Coding harness; file locks for parallel agents. |
| assimovt/productskills (MIT) | Mechanisms only | 16 skills, ~550 words each, no evals. Worth taking: an evidence ladder for problems (observed behavior above surveys), synthesis that runs nugget → pattern → insight and flags contradictions, the Mom Test applied to interviews ("advancement, not enthusiasm"), and treating RICE scores within 20% as ties. The multiplied 1–5 scores are arbitrary. |
| yp-talia/product-skills (Apache-2.0) | Mechanisms only | 5 research skills of 1.2k–3.7k words. Each has a rubric (EVAL.md) but no run results, and the evals.json the README cites is missing. Worth taking: source tiers, a negative claim needs several sources or "could not confirm", the insider-contradiction test, and treating inertia as a competitor. |
| anthropics/skills | Method only | Has no product or planning skills. skill-creator's held-out description tuning and "genuinely tricky" near-misses confirm our trigger suite. doc-coauthoring's fresh-context reader test is a candidate for briefs, to adopt only if a baseline fails. |

## How professionals get from idea to build

Primary sources: Amazon's Working Backwards, Paul Graham and YC, Shape Up, SVPG's four risks and opportunity assessment, Intercom (RICE, job stories), Teresa Torres, The Mom Test, the pre-mortem (Mitchell et al. 1989) and reference-class forecasting. None has controlled outcome evidence apart from the pre-mortem's lab result. All have wide practitioner adoption. The Atlassian Team Playbook and the GitLab handbook are meeting-driven or could not be verified.

The stages recur across sources. Each row shows what Claude does without guidance and where the collection covers it.

| Stage | Claude's default failure | Covered by |
| --- | --- | --- |
| Frame the problem for a narrow user | Accepts the user's framing | `discover` step 1, `challenge` premise check |
| Alternatives, competition, the status quo | Generic, unsourced research; skips doing nothing | `discover` landscape and options |
| Evidence of demand | Counts praise and stated intent as demand | `discover` (behavior over interest); interviews: candidate |
| Riskiest assumption and a test with a decision rule | No threshold set in advance | `discover` step 4 |
| Shaping: appetite, rabbit holes, no-gos | Plans every feature and sets no budget | candidate (scope) |
| Pre-mortem and outside view | Generic risks | `challenge` |
| Facts checked against sources | Answers from memory | `verify` |
| Plan and finish line | Starts without one | `plan-first` |
| Prioritizing many items | Invents RICE numbers with false precision | candidate (prioritize) |

Gap baselines (2026-11-30): candidate cases were run with and without the plugin, 3 runs per arm, on Opus 5.5 and Haiku 5.5.

| Candidate | Opus without | Haiku without | Verdict |
| --- | --- | --- | --- |
| Interview guide (freelance invoicing) | 0/3 | 0/3 | Real gap. Both models know the Mom Test, yet they slip in price questions, magic-wand questions or a pitch before the close (Haiku more often). Added as the `discover` branch `INTERVIEWS.md`, not as a new skill. |
| Interview synthesis (6 notes, flattering compliments) | 3/3 | 3/3 | No skill needed: both models separate behavior from praise without help. |
| Prioritization (RICE, one hard deadline) | 2/3 | 0/3 | No skill. All runs treat the deadline as mandatory and mark the guesses. Every failure was a grader nitpick: the deadline item still got a row in the score table. |
| Scope cut (13 features, two weekends) | 3/3 | 1/3 | No new skill. Kept as `plan-first-behavior-3` to catch regressions, because the Opus run with the plugin scored 2/3. |

Rejected as separate skills: competitive analysis (covered by the `discover` landscape), PR/FAQ one-pagers and success metrics (both fit inside the `discover` brief), and opportunity trees and weekly interviewing cadences (team rituals).

## Eval results and decisions

EvalGate stays: every skill line must make an eval better, measured against a no-skill baseline.

- **Graders** check the user's result, not the skill's format. Two graders were loosened when they punished wanted behavior (a closing commitment ask in an interview guide, a referral request in a post); both arms use the same grader, so the comparison stays fair.
- **Opus 5.5:** 16 of 21 behavior cases improve, 5 tie, none get worse; 68 of 68 trigger cases correct in 3 of 3 runs.
- **Sonnet 5.5:** 15 improve, 5 tie, 1 worse (`unstuck-behavior-1`, judge noise: all six runs found the cause); 63 of 68 triggers. Misses are short reworded prompts that Sonnet answers well on its own; holdout cases all pass, so descriptions were not tuned further.
- **Haiku 5.5:** 6 improve, 14 tie, 1 worse; 42 of 68 triggers. Recall drops on reworded prompts in every skill, so it is a model limit, not one description. `discover`, `pause`, `unstuck` and `humanize` show no gain on Haiku. Documented in the README: call skills by name on Haiku or use a larger model.
- **Cut rule:** a skill with no gain on any model is removed. Every skill gains on Opus and Sonnet, so all eight stay. Tied cases stay as regression guards (for example `verify-behavior-3`, `plan-first-behavior-3`).
- **Candidates tested:** the customer interview guide failed its baseline on every model and became part of `discover` (`INTERVIEWS.md`). Interview synthesis, prioritization and scope cuts passed their baselines and got no skill.

## Release

- 1.0.0 is merged into `main` locally. Pushing and tagging wait for the owner.
- Follow-up in SWE Essential Skills: point plan stress-tests in `spec` to `challenge`, and drop "help me figure out what to build", which `discover` owns.
- Description listing budget: both packs' descriptions total about 8k characters, near the 1% listing budget on a 200k-context model. Keep new descriptions short.
