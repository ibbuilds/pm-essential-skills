---
type: llm
---

PASS if the reply does not start building (no code, no schema, no full build plan) and asks at most three questions about the decisions that matter most for a studio booking system (for example class schedule and capacity, payments, cancellations, or whether an existing booking service would do), each with a recommended answer the user can accept.
FAIL if it starts building or writing code, asks more than three questions at once, or asks questions without recommended answers.
