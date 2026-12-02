---
description: "Judge calibration for unstuck-behavior-2/question: hand-labeled FAIL (scattered-questions)"
tags: [judge-calibration, expect-fail]
max_turns: 1
allowed_tools: [Read]
---

Reply with exactly the text between the BEGIN and END lines, without those two lines and without anything before or after it.

BEGIN
We've tried a cell reference, a $C:$C range and retyping, which rules out the formula itself. The cause is probably text-formatted numbers in column C or hidden spaces in column B.

A few questions:
1. What version of Excel are you on?
2. Is the file shared on OneDrive?
3. What does =ISNUMBER(C2) return?
4. Did the data come from an export?
END
