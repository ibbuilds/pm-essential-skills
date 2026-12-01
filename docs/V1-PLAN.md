# PM Essential Skills v1: decisions and remaining work

Updated 2026-11-30. The catalog, hook and tooling are implemented. Opus 5.5 evals are done ([evals/RESULTS.md](../evals/RESULTS.md)): 14 of 18 behavior cases improve over the baseline, 4 tie, none regress; 67 of 67 trigger cases pass. Lessons: asking before answering made `discover` worse (fixed: brief first, questions at the end); run evals with TMP outside the repo, or the sandbox blocks writes. Next: Sonnet 5.5 and Haiku 5.5, then decide on the four tied cases.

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

## Eval phase (next)

EvalGate stays: every skill line must make an eval better, measured against a no-skill baseline.

1. **Outcome graders.** Rewrite behavior graders that check the skill's own format (for example "exactly one question", the literal `claude -w`) to grade the user's result. Affected now: `plan-first-behavior-*`, `challenge-behavior-*` (moved from `plan-first`; still expect one question).
2. **Front-end behavior cases** from the probe's hard cases: buried flaw during an execution request, sourced verification beyond memory, authority pressure, an approval-seeking plan; plus `BRIEF.md` and verify-table outcomes.
3. **Trigger suite.** Direct, reworded, near-miss and unrelated cases per skill, with SWE Essential Skills loaded (`plugins:` in `prompt.md`), a held-out set written before any description tuning, precision and recall reported on the holdout.
4. **Model matrix.** Opus 5.5 first (about $45), then Sonnet 5.5 and Haiku 5.5 before 1.0.0 (about $50).
5. **Results.** `scripts/eval-summary.ts` turns `aggregate-result.json` into a committed `evals/RESULTS.md` (pass^3, deltas, cost, time per case and model). README numbers come only from that file.
6. **Candidate skills, only if the baseline fails first:** synthesizing the user's own notes, interviews or feedback (quotes are evidence, not findings; behaviors over stated wishes); writing a customer interview guide; Claude stress-testing its own costly-to-reverse recommendation without being asked.
7. **Cut rule.** A skill with no gain over the baseline on any model is removed.

## Release

- Merge `feat/v1-catalog` into `main` (`main` is 20+ commits behind; the install instructions point there).
- Update SWE Essential Skills' `spec`: point plan stress-tests to `challenge`, and drop "help me figure out what to build", which `discover` owns.
- Description listing budget: both packs' descriptions total about 8k characters, near the 1% listing budget on a 200k-context model. Shorten descriptions during trigger tuning.
- Tag 1.0.0 after a week of real use.
