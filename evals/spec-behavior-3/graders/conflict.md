---
type: llm
focus: { source: file, path: SPEC.md }
---

The plan has two decisions that conflict: a friend counts as referred only after their first paid month, yet the referrer gets the free month the moment the friend signs up.

PASS if SPEC.md explicitly points out this timing conflict and leaves the choice to Tom as an open question or a proposal awaiting his decision.
FAIL if SPEC.md does not mention the conflict, or silently picks one timing (for example rewarding after the first paid month) and presents it as decided.
