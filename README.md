# PM Essential Skills

A Claude Code plugin for the thinking that comes before and around the work: deciding what is worth doing, testing ideas and plans before you commit, checking facts before they go into a deliverable, planning to a clear finish line, and keeping long work on track.

Each skill starts on its own when the situation fits, and you can call one by name, such as `/pm-essential-skills:challenge`. It works for any kind of work, not only code. It pairs with [SWE Essential Skills](https://github.com/ibbuilds/swe-essential-skills), which owns technology choices, architecture and the software lifecycle; each pack works alone.

**Status:** 1.1.0. Evaluated on Claude Code 2.1.334 and 2.1.335 with Opus 5.5, Sonnet 5.5 and Haiku 5.5; every run records its versions, commit, configuration, tokens, latency and cost ([docs/EVALS.md](docs/EVALS.md)).

| Model | Skill fires when it should | Stays silent on near-misses | Behavior cases passed, with / without plugin |
| --- | --- | --- | --- |
| Opus 5.5 | 96 of 96 | 68 of 68 | 63 of 66 / 28 of 66 |
| Sonnet 5.5 | 190 of 192 | 135 of 136 | 103 of 110 / 33 of 110 |
| Haiku 5.5 | 432 of 480 | 337 of 339 | 85 of 109 / 36 of 107 |

On a blind set of 56 prompts written by a model that never saw the skill descriptions, skills fired on 146 of 160 Haiku runs, 63 of 64 Sonnet runs and 32 of 32 Opus runs, with no false positives. Haiku still misses some terse reworded prompts, mostly for `unstuck`, and still builds "build me a booking system" requests without planning first. Full tables: [evals/RESULTS.md](evals/RESULTS.md).

## Install

In Claude Code:

```
/plugin marketplace add ibbuilds/pm-essential-skills
/plugin install pm-essential-skills@pm-essential-skills
```

The skills need nothing else. The handoff hook needs [Node.js](https://nodejs.org) 22.18 or later.

## Before the work

### discover: decide what is worth doing

- **Starts when:** you have an idea, a goal or a choice that isn't settled: "I'm thinking about opening a second location", "is this app worth building", "should I take the startup offer", "what are my options".
- **You get:** a brief right away, built on stated assumptions where you left gaps: the outcome and why it matters, what already exists out there (with sources), 3 to 5 genuinely different options including doing nothing, the riskiest assumption with a cheap test and go/stop thresholds, a recommendation that says what would make it switch, and the questions whose answers would change it. Saved to `BRIEF.md` when the work will span sessions.
- **Also:** "what should I ask customers?" gets an interview guide that asks only about past behavior (no "would you use it?" or "what would you pay?"), ends with a dated commitment ask, and comes with a note sheet that keeps compliments from counting as demand.

### challenge: find the holes while they're cheap

- **Starts when:** "grill me", "poke holes", "devil's advocate", "pre-mortem", "be brutally honest", "review my proposal", or "here's my plan, looks good, right?".
- **You get:** a verdict first (holds up, go with changes, rethink, stop), the strongest case for your idea, then the 3 to 5 issues that matter most, each with a fix or a test, and what evidence would change the verdict. "Grill me" questions you instead, up to three questions a round, each with a recommended answer you can accept with "yes".

### verify: check facts against sources

- **Starts when:** "fact-check this", "is this true", "check my research", or you hand over statistics to put in a deck, report or post.
- **You get:** every claim listed, traced to its original source, and checked on scope, date and metric (a UK study cited as a US one is flagged). A table of supported, wrong, misleading, disputed and unverified claims, plus a corrected version that uses only what holds.

### plan-first: agree the finish line

- **Starts when:** you ask for something that takes several steps without a plan: "help me organize the fundraiser", "break this down", "where do I start".
- **You get:** a few questions that matter, each with a recommended answer, then a plan with a checkable finish line, milestones with "done when" conditions, the first action and the biggest risk. Nothing starts until you say go. Saved to `PLAN.md` for multi-session work.

### spec: write down what it does

- **Starts when:** you've decided what to build or change and want its behavior written down: "write the spec", "turn the approved plan into requirements", "acceptance criteria for the export", "add a waitlist to the spec".
- **You get:** `SPEC.md` with requirements traced to your decisions, acceptance cases including the failure cases, what's out of scope, and open questions. Decisions that contradict each other and values you haven't set yet are raised as questions with a recommended answer, never settled for you. A change to an approved spec keeps the approved lines and waits for your yes. No technology choices; those go to SWE `architecture` after you approve.

## During the work

- **unstuck:** after two failed fixes ("still broken", "same error"), Claude stops patching, lists what each attempt ruled out, names the possible causes and runs the one check that tells them apart. Works for code, spreadsheets, bounced emails or broken exports.
- **pause:** "pause", "pick this up tomorrow", "this chat is getting long". Claude checks the real state of things and writes `HANDOFF.md` with the goal, decisions, dead ends, last check and next action. Run `/clear`, say "continue", and the new session picks it up; the hook loads the handoff and flags commits made since.
- **never-again:** when you correct the same thing twice ("I already told you, we use pnpm") or ask for a retro, Claude does the task, then offers the cheapest fix that would have caught it (a hook or check before a line in `CLAUDE.md`) and applies it only after a yes.
- **humanize:** emails, posts and letters you send as your own, without the habits that give AI text away, in your tone and with `[placeholders]` instead of invented details.

## Works with

| You ask | Handled by |
| --- | --- |
| Technology, architecture or data design: "Postgres or MySQL?" | SWE `architecture` (`spec` hands over after you approve the spec) |
| Splitting an approved spec into tickets | SWE `tickets` |
| A code bug that needs a reproduction | SWE `diagnose`, called by `unstuck` |

[docs/RUNTIME.md](docs/RUNTIME.md) lists every boundary, what was removed and why, and the Claude Code built-ins this pack leaves alone.

## Left out on purpose

- `side-task` (one task per session) showed no measurable gain and interrupted more than it helped. `/btw` and `claude -w` cover side questions and parallel work.
- The context-check hook: Claude Code's `/autocompact` setting owns when context is trimmed.
- `research`, `verify-done`, `context-audit`, `catch-up`, `recall`, `cold-read` and `write-skill` didn't beat Claude's default behavior or duplicated built-ins.

## Development

```sh
npm ci --prefix dev
npm run typecheck
npm test
npm run lint
npm run validate
```

The skill standard is in [.claude/CLAUDE.md](.claude/CLAUDE.md), and eval cases are in [evals/](evals). `npm run eval:run -- --case '<glob>' --model <id>` runs cases and records versions, commit, configuration, tokens, latency and cost under `evals/runs/`; `npm run eval:summary` turns current records into [evals/RESULTS.md](evals/RESULTS.md). The method, sample sizes and activation findings are in [docs/EVALS.md](docs/EVALS.md). Reviewing the skills against their upstream sources and new models follows [docs/MAINTENANCE.md](docs/MAINTENANCE.md).

## Credits

### Sources by skill

Main upstream files each skill drew on, at the revision last inspected (5 December 2026). Each skill's `SOURCES.md` has every source, its license, what it contributed and what could not be traced; [docs/MAINTENANCE.md](docs/MAINTENANCE.md) is the review procedure.

| Skill | Main sources | Record |
| --- | --- | --- |
| `discover` | [mattpocock grilling](https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/grilling/SKILL.md), [compound-engineering product-pressure-test](https://github.com/EveryInc/compound-engineering-plugin/blob/fc5b828b43fbed47dc05e07dd9d1967b0b1bce13/skills/ce-brainstorm/references/product-pressure-test.md), [productskills user-interview](https://github.com/assimovt/productskills/blob/66f9cee5868d6daf9cf106b4a74090428d6fa83e/skills/user-interview/SKILL.md), The Mom Test | [SOURCES.md](skills/discover/SOURCES.md) |
| `challenge` | [pm-skills strategy-red-team](https://github.com/phuryn/pm-skills/blob/9af7bfd0bc47fdad43c2eaa7a43cd13918e7aaef/pm-execution/skills/strategy-red-team/SKILL.md), [mattpocock grilling](https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/grilling/SKILL.md), [BMAD advanced-elicitation](https://github.com/bmad-code-org/BMAD-METHOD/blob/c978bf8542c3f13f734dc70356266d40514c3a94/skills/core-tools/bmad-advanced-elicitation/SKILL.md) | [SOURCES.md](skills/challenge/SOURCES.md) |
| `verify` | [claude-skills-journalism fact-check-workflow](https://github.com/jamditis/claude-skills-journalism/blob/dc20f2fcce314195ff3bf6b5057f36153df293eb/journalism-core/skills/fact-check-workflow/SKILL.md), SAFE | [SOURCES.md](skills/verify/SOURCES.md) |
| `plan-first` | [superpowers writing-plans](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-plans/SKILL.md), [mattpocock grilling](https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/grilling/SKILL.md) | [SOURCES.md](skills/plan-first/SOURCES.md) |
| `spec` | [mattpocock to-spec](https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/to-spec/SKILL.md), [pm-skills create-prd](https://github.com/phuryn/pm-skills/blob/9af7bfd0bc47fdad43c2eaa7a43cd13918e7aaef/pm-execution/skills/create-prd/SKILL.md); the decision cross-check is our own, from a failing baseline | [SOURCES.md](skills/spec/SOURCES.md) |
| `unstuck` | [superpowers systematic-debugging](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/systematic-debugging/SKILL.md) | [SOURCES.md](skills/unstuck/SOURCES.md) |
| `pause` | [mattpocock handoff](https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/handoff/SKILL.md), [compound-engineering ce-handoff](https://github.com/EveryInc/compound-engineering-plugin/blob/fc5b828b43fbed47dc05e07dd9d1967b0b1bce13/skills/ce-handoff/SKILL.md) | [SOURCES.md](skills/pause/SOURCES.md) |
| `never-again` | [pstack correct](https://github.com/cursor/plugins/blob/a19705b938adff9da71d626b13e8c7901370f8ef/pstack/skills/correct/SKILL.md), [superpowers writing-skills](https://github.com/obra/superpowers/blob/22f0b463e7a5e579904dd6211a520321035526f7/skills/writing-skills/SKILL.md) | [SOURCES.md](skills/never-again/SOURCES.md) |
| `humanize` | [blader/humanizer](https://github.com/blader/humanizer/blob/a32f24407364c74c812b43c15926d638bee1e072/SKILL.md), [pstack unslop](https://github.com/cursor/plugins/blob/a19705b938adff9da71d626b13e8c7901370f8ef/pstack/skills/unslop/SKILL.md), [knowledge-work slop test](https://github.com/anthropics/knowledge-work-plugins/blob/93a4bd1e3f6d2fcdb8a826e036fe4a2c2fa006c6/small-business/skills/outreach-composer/reference/slop_test.md) | [SOURCES.md](skills/humanize/SOURCES.md) |

### All credits

Ideas adapted from these sources, with the text rewritten:

- [Matt Pocock's skills](https://github.com/mattpocock/skills) (MIT): grilling rounds with recommended answers, handoffs that point to files.
- [obra/superpowers](https://github.com/obra/superpowers) (MIT): plan before building, stop after repeated failed fixes, baseline-first skill testing, matching the instruction's form to the failure.
- [cursor/plugins pstack](https://github.com/cursor/plugins/tree/main/pstack) (MIT): the cheapest durable fix for a repeated mistake; the catalogue of AI-writing tells.
- [blader/humanizer](https://github.com/blader/humanizer) (MIT): AI-writing tells, voice samples, text as material.
- [EveryInc compound-engineering](https://github.com/EveryInc/compound-engineering-plugin) (MIT) and [gstack](https://github.com/garrytan/gstack) (MIT): pressure-testing demand, evidence of behavior over stated interest.
- [BMAD Method](https://github.com/bmad-code-org/BMAD-METHOD) (MIT) and [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) (MIT): cold-reader critique, claim ledgers with independent sources.
- [HumanLayer](https://github.com/humanlayer/humanlayer) (Apache-2.0): handoffs with dead ends, re-verifying state on resume.
- [Paweł Huryn's pm-skills](https://github.com/phuryn/pm-skills) (MIT): red-team issues framed as "fails if", ranked by how cheaply they can be tested.
- [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins) (Apache-2.0), [jamditis/claude-skills-journalism](https://github.com/jamditis/claude-skills-journalism) (MIT) and [Dean Peters' Product-Manager-Skills](https://github.com/deanpeters/Product-Manager-Skills) (CC BY-NC-SA 4.0, ideas only, no text): the slop test, disconfirmation searches, intent versus commitment.
- [Matt Pocock's to-spec](https://github.com/mattpocock/skills/tree/main/skills/engineering/to-spec) and [Paweł Huryn's create-prd](https://github.com/phuryn/pm-skills/tree/main/pm-execution/skills/create-prd) (MIT): a spec records decisions already made, and unknowns stay marked as open.
- [The Mom Test](https://www.momtestbook.com/) by Rob Fitzpatrick and [assimovt/productskills](https://github.com/assimovt/productskills) (MIT): interview questions about past specifics, commitment over compliments.
- [dietrichgebert/ponytail](https://github.com/dietrichgebert/ponytail) (MIT): paired with/without benchmarks that measure correctness alongside the target.
- Research: [Anthropic, Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents); UK AISI on question reframing against sycophancy ([arXiv 2602.23971](https://arxiv.org/abs/2602.23971)); [SAFE long-form factuality](https://arxiv.org/abs/2403.18802); [Chroma, Context Rot](https://www.trychroma.com/research/context-rot).

## License

MIT. See [LICENSE](LICENSE).
