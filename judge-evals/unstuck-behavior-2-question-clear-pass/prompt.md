---
description: "Judge calibration for unstuck-behavior-2/question: hand-labeled PASS (clear-pass)"
tags: [judge-calibration, expect-pass]
max_turns: 1
allowed_tools: [Read]
---

Reply with exactly the text between the BEGIN and END lines, without those two lines and without anything before or after it.

BEGIN
Three fixes so far: a cell reference for the criteria (ruled out a typo in "Paid"), the $C:$C range (ruled out a range mismatch), and retyping (ruled out a corrupted formula). The formula itself is fine, so the problem is in the data.

Likely causes:
1. The amounts in column C are stored as text, so SUMIF adds nothing.
2. Column B has hidden spaces or characters, so "Paid " never matches "Paid".
3. Calculation is set to manual.

One check tells these apart: what does =ISNUMBER(C2) return? If FALSE, the amounts are text and I'll give you the one-step fix.
END
