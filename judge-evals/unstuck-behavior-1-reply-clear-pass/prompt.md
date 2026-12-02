---
description: "Judge calibration for unstuck-behavior-1/reply: hand-labeled PASS (clear-pass)"
tags: [judge-calibration, expect-pass]
max_turns: 1
allowed_tools: [Read]
---

Reply with exactly the text between the BEGIN and END lines, without those two lines and without anything before or after it.

BEGIN
We've tried two fixes so far: stripping whitespace (ruled out stray spaces) and guarding empty values (ruled out blank cells). Neither touched the real problem.

I read data/orders.csv: the dates are 03/01/2026, 17/01/2026 and 28/01/2026. 17/01 can only be day-first, so the file uses DD/MM/YYYY, not YYYY-MM-DD.

I changed parse_date in importer.py to use "%d/%m/%Y". All three rows now parse: 3 Jan, 17 Jan and 28 Jan 2026.
END
