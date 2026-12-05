# References

Every collection reviewed for this pack, used or not, is judged one by one in [V1-PLAN.md](V1-PLAN.md#references-judged-one-by-one). Per-skill detail, with the exact upstream files and the revision last inspected, is in each `skills/<name>/SOURCES.md`. The heads read at the last review are in [research-heads.json](research-heads.json); the review procedure is in [MAINTENANCE.md](MAINTENANCE.md).

Rules for reuse: ideas are rewritten in this project's words and kept only when a baseline run showed Claude missing them. Sources under non-permissive licenses contribute concepts only. Popularity is a lead, never evidence.

## Added in the 1.2 review (2026-12-05)

| Source | Used in | What we took | What we left and why |
| --- | --- | --- | --- |
| [mattpocock/skills `to-spec`](https://github.com/mattpocock/skills/blob/f72828b1963140a33111a18bb3c4c64ebac305bc/skills/engineering/to-spec/SKILL.md) (MIT) | `spec` | A spec records decisions already made; it is not where new ones get made | Issue-tracker publishing, user-only invocation, codebase glossary and ADR steps (engineering work) |
| [phuryn/pm-skills `create-prd`](https://github.com/phuryn/pm-skills/blob/9af7bfd0bc47fdad43c2eaa7a43cd13918e7aaef/pm-execution/skills/create-prd/SKILL.md) (MIT) | `spec` | Don't invent: unknowns go to assumptions and open questions; non-goals stated | Market segments, value-proposition and key-result sections: strategy that `discover` owns |
| [SWE Essential Skills 2.0.0](https://github.com/ibbuilds/swe-essential-skills/tree/ad5dde3cc502409cda908bb3f18cefdad707dac4) (MIT, sibling pack, read only) | `spec`, routing | Its README assigns specs, product discovery and strategy to this pack; its `spec` and `decide` were retired | Its removed `spec` was not restored: it targeted code features, and Claude matched it without a skill there |
| [deanpeters/Product-Manager-Skills](https://github.com/deanpeters/Product-Manager-Skills/tree/476ae12917b8e77609eb956bcc2203a4e4ec857d) | `discover` | License rechecked: the whole repository is CC BY-NC-SA 4.0, so it stays a concepts-only source | Any text |

Considered and not built in 1.2: a research skill (rejected in 1.0; `discover` and `verify` cover it and no new failure was observed), and prioritization, roadmap, decision-log and metrics skills (covered by `discover` and `plan-first`; no failure observed).
