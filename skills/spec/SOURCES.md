# Sources for the spec skill

Not linked from SKILL.md and never loaded by the model. Ideas are rewritten in this project's words; no upstream text is copied. Upstream files were inspected on 2026-12-05 at the revisions linked below.

| Source | File (last inspected) | License | What it contributed | Use | Confidence |
| --- | --- | --- | --- | --- | --- |
| mattpocock/skills | [skills/engineering/to-spec/SKILL.md](https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/to-spec/SKILL.md), [docs/engineering/to-spec.md](https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/docs/engineering/to-spec.md) | MIT | A spec records decisions already made and is not where new ones get made | adapted idea | confirmed in file |
| phuryn/pm-skills | [pm-execution/skills/create-prd/SKILL.md](https://github.com/phuryn/pm-skills/blob/9af7bfd0bc47fdad43c2eaa7a43cd13918e7aaef/pm-execution/skills/create-prd/SKILL.md) | MIT | Don't invent: unknowns go to open questions, marked; state non-goals | adapted idea | confirmed in file |
| This project, `plan-first` and `challenge` | `skills/plan-first/SKILL.md`, `skills/challenge/SKILL.md` | MIT | Questions with a recommended answer worded so "yes" accepts it; approval only on an explicit yes | own prior work | n/a |
| Given/When/Then acceptance (behavior-driven development, Dan North) | n/a | n/a | Acceptance cases as situation, action, outcome | concept only | n/a |

## History

- Added in 1.2.0. Baseline before any skill text (commit fb3a174): Haiku 5.5 missed conflicting decisions in an approved plan in about 9 of 10 runs with and without the 1.1.0 plugin; Sonnet 5.5 passed without a skill. The cross-check step (every decision against every other, per user and moment) is this project's own answer to that failure; neither upstream file has it.
- Earlier versions of this pack routed spec requests to another plugin's skill that no longer exists; 1.2.0 makes specs part of this pack, written from its own eval failure, with nothing copied from that skill.

## Not adopted / limits

- to-spec's issue-tracker publishing, user-only invocation, glossary and ADR steps: engineering workflow, outside this pack.
- create-prd's market segments, value propositions and key results: strategy belongs to `discover`.
- Spec Kit and OpenSpec (delta specs, consistency analysis) were noted in research but not inspected at a revision; no idea from them is claimed here.
