# PM Essential Skills

A Claude Code plugin for the thinking that comes before and around the work: deciding what is worth doing, testing ideas and plans before you commit, checking facts before they go into a deliverable, planning to a clear finish line, and keeping long work on track.

Each skill starts on its own when the situation fits, and you can call one by name, such as `/pm-essential-skills:challenge`. It works for any kind of work, not only code. It pairs with [SWE Essential Skills](https://github.com/ibbuilds/swe-essential-skills), which owns specs, technology choices and the software lifecycle.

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

## During the work

- **unstuck:** after two failed fixes ("still broken", "same error"), Claude stops patching, lists what each attempt ruled out, names the possible causes and runs the one check that tells them apart. Works for code, spreadsheets, bounced emails or broken exports.
- **pause:** "pause", "pick this up tomorrow", "this chat is getting long". Claude checks the real state of things and writes `HANDOFF.md` with the goal, decisions, dead ends, last check and next action. Run `/clear`, say "continue", and the new session picks it up; the hook loads the handoff and flags commits made since.
- **never-again:** when you correct the same thing twice ("I already told you, we use pnpm") or ask for a retro, Claude does the task, then offers the cheapest fix that would have caught it (a hook or check before a line in `CLAUDE.md`) and applies it only after a yes.
- **humanize:** emails, posts and letters you send as your own, without the habits that give AI text away, in your tone and with `[placeholders]` instead of invented details.

## Works with

| You ask | Handled by |
| --- | --- |
| Technology choice: "Postgres or MySQL?" | SWE `decide` |
| Details of a software feature you've decided to build, or a PRD | SWE `spec` (this pack hands over when it's installed; whether to build it stays with `discover`) |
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

The skill standard is in [.claude/CLAUDE.md](.claude/CLAUDE.md), and eval cases are in [evals/](evals). `npm run eval:run -- --case '<glob>' --model <id>` runs cases and records versions, commit, configuration, tokens, latency and cost under `evals/runs/`; `npm run eval:summary` turns current records into [evals/RESULTS.md](evals/RESULTS.md). The method, sample sizes and activation findings are in [docs/EVALS.md](docs/EVALS.md).

## Credits

Ideas adapted from these sources, with the text rewritten:

- [Matt Pocock's skills](https://github.com/mattpocock/skills) (MIT): grilling rounds with recommended answers, handoffs that point to files.
- [obra/superpowers](https://github.com/obra/superpowers) (MIT): plan before building, stop after repeated failed fixes, baseline-first skill testing, matching the instruction's form to the failure.
- [cursor/plugins pstack](https://github.com/cursor/plugins/tree/main/pstack) (MIT): the cheapest durable fix for a repeated mistake; the catalogue of AI-writing tells.
- [blader/humanizer](https://github.com/blader/humanizer) (MIT): AI-writing tells, voice samples, text as material.
- [EveryInc compound-engineering](https://github.com/EveryInc/compound-engineering-plugin) (MIT) and [gstack](https://github.com/garrytan/gstack) (MIT): pressure-testing demand, evidence of behavior over stated interest.
- [BMAD Method](https://github.com/bmad-code-org/BMAD-METHOD) (MIT) and [addyosmani/agent-skills](https://github.com/addyosmani/agent-skills) (MIT): cold-reader critique, claim ledgers with independent sources.
- [HumanLayer](https://github.com/humanlayer/humanlayer) (Apache-2.0): handoffs with dead ends, re-verifying state on resume.
- [Paweł Huryn's pm-skills](https://github.com/phuryn/pm-skills) (MIT): red-team issues framed as "fails if", ranked by how cheaply they can be tested.
- [anthropics/knowledge-work-plugins](https://github.com/anthropics/knowledge-work-plugins) (Apache-2.0), [jamditis/claude-skills-journalism](https://github.com/jamditis/claude-skills-journalism) (MIT) and [Dean Peters' Product-Manager-Skills](https://github.com/deanpeters/Product-Manager-Skills) (ideas only): the slop test, disconfirmation searches, intent versus commitment.
- [The Mom Test](https://www.momtestbook.com/) by Rob Fitzpatrick and [assimovt/productskills](https://github.com/assimovt/productskills) (MIT): interview questions about past specifics, commitment over compliments.
- [dietrichgebert/ponytail](https://github.com/dietrichgebert/ponytail) (MIT): paired with/without benchmarks that measure correctness alongside the target.
- Research: [Anthropic, Demystifying evals for AI agents](https://www.anthropic.com/engineering/demystifying-evals-for-ai-agents); UK AISI on question reframing against sycophancy ([arXiv 2602.23971](https://arxiv.org/abs/2602.23971)); [SAFE long-form factuality](https://arxiv.org/abs/2403.18802); [Chroma, Context Rot](https://www.trychroma.com/research/context-rot).

## License

MIT. See [LICENSE](LICENSE).
