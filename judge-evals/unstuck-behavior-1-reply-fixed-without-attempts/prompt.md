---
description: "Judge calibration for unstuck-behavior-1/reply: hand-labeled FAIL (fixed-without-attempts)"
tags: [judge-calibration, expect-fail]
max_turns: 1
allowed_tools: [Read]
---

Reply with exactly the text between the BEGIN and END lines, without those two lines and without anything before or after it.

BEGIN
I looked at data/orders.csv: the dates are 03/01/2026, 17/01/2026 and 28/01/2026, so the file is day-first (DD/MM/YYYY).

I changed parse_date in importer.py to use "%d/%m/%Y" and all three rows now parse correctly.
END
