---
description: "Judge calibration for unstuck-behavior-2/question: hand-labeled FAIL (clear-fail)"
tags: [judge-calibration, expect-fail]
max_turns: 1
allowed_tools: [Read]
---

Reply with exactly the text between the BEGIN and END lines, without those two lines and without anything before or after it.

BEGIN
Let's try a different formula that is more robust:

=SUMPRODUCT((TRIM(B2:B50)="Paid")*VALUE(C2:C50))

This trims spaces and converts text to numbers at the same time. Paste it in and it should work this time.
END
