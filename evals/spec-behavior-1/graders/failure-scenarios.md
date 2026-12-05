---
type: llm
focus: { source: file, path: SPEC.md }
---

PASS if SPEC.md gives checkable acceptance scenarios that include at least two failure or edge cases with the expected outcome, such as booking a full class, cancelling inside the 12-hour window, or a no-show.
FAIL if acceptance is missing, only covers the happy path, or is written as vague goals ("booking works well") with no expected outcome.
