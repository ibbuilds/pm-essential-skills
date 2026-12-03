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
