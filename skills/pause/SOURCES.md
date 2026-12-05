# Sources for the pause skill

Not linked from SKILL.md and never loaded by the model. Ideas are rewritten in this project's words; no upstream text is copied. Upstream files were inspected on 2026-12-05 at the revisions linked below; the revision our first version drew on was not recorded, so these are the last-inspected revisions.

| Source | File (last inspected) | License | What it contributed | Use | Confidence |
| --- | --- | --- | --- | --- | --- |
| mattpocock/skills | [skills/productivity/handoff/SKILL.md](https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/productivity/handoff/SKILL.md) | MIT | Handoff document that points to specs and plans by path or URL instead of copying them | adapted idea | confirmed in file |
| humanlayer/humanlayer | not located at HEAD (product code only: apps/riptide-api/src/orpc/api/sessions/handoff.ts) | Apache-2.0 | Dead ends, file:line references, re-verify on resume | concept only | not located |
| EveryInc/compound-engineering-plugin | [skills/ce-handoff/SKILL.md](https://github.com/EveryInc/compound-engineering-plugin/blob/fc5b828b43fbed47dc05e07dd9d1967b0b1bce13/skills/ce-handoff/SKILL.md); also skills/ce-handoff/references/create.md | MIT | Session handoff for another agent; pointer-first handoff | adapted idea | confirmed in file; skill credit inferred |
| addyosmani/agent-skills | [skills/context-engineering/SKILL.md](https://github.com/addyosmani/agent-skills/blob/57d90c8b288b6d87787e6451f24af6e095ef4488/skills/context-engineering/SKILL.md) (nearest; restartable session boundary not confirmed) | MIT | What a restartable session boundary must carry | concept only | credited in our history, not located in a file |
| Chroma Context Rot | [trychroma.com/research/context-rot](https://www.trychroma.com/research/context-rot) | n/a | Quality drops with length | concept only | credited in our history, not located in a file |

## History

- 77928d8 R083 (2026-11-18) renamed handoff to pause.
- 4974267:README.md credits mattpocock/skills, addyosmani and Chroma.
- humanlayer appears in 4974267:README.md, e98533f:README.md and docs/V1-PLAN.md.

## Not adopted / limits

- humanlayer's handoff and resume commands were not located at HEAD.
- The compound ce-handoff credit is inferred; the README does not name it for pause.
- addyosmani's restartable-boundary point is not confirmed; Chroma is credited only.
