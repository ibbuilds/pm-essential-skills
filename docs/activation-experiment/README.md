# Activation experiment records

Evidence for the hypothesis table in [../EVALS.md](../EVALS.md#activation-what-we-found). Each variant was a copy of the plugin with only the skill descriptions changed; `variants/<name>.md` lists those descriptions.

| Variant | What changed |
| --- | --- |
| `base` | The 1.0 descriptions ("Use when ...") |
| `pushy` | "MUST be called FIRST, before replying, whenever ..." |
| `value` | Leads with what the skill produces |
| `direct` | "Call it before replying, instead of answering directly, when ..." |
| `direct2` | `direct`, with the situation named before the example phrases (adopted in 1.1) |
| `cand` | The same descriptions as `direct2` and the release; the copy used for the blind runs |

`runs/` holds the run records (`manifest.json` and `runs.jsonl`, same format as `evals/runs/`). `runs/blind/base` and `runs/blind/cand` are the before and after runs on the blind cases. These records are not pooled into `evals/RESULTS.md`, because their fingerprints describe the variant copies, not the released skills.

## plan-first in 1.1.0

Haiku 5.5, plan-first's description only, non-blind cases (blind cases were removed from the variant copies). Records in `runs/plan-first-1.1/`, descriptions in `variants/plan-first-*.md`.

| Variant | Change | Trigger positives | `plan-first-behavior-1` fired | "How should I sequence the work..." |
| --- | --- | --- | --- | --- |
| release candidate | – | 35/50 | 0/5 | 5/5 |
| `build` | adds "building a website, app or system"; drops "what's the order of things" | 38/50 | 0/3 | 3/5 |
| `build2` (adopted) | adds "building an app, site or system"; keeps every phrase but the duplicate quoted "roadmap" | 39/50 | 0/5 | 4/5 |
| `build3` | `build2` with "Call it before acting, instead of starting directly" | 38/50 | 2/5 | 3/5 |
| `build4` | `build2` with "before replying or acting, instead of answering or starting directly" | 38/50 | 2/8 | 3/5 |

`build` was also run on every near-miss case (132/132 silent) and on discover's trigger cases (38/39; the miss fired no skill, and the release scores 3/5 on that prompt).
