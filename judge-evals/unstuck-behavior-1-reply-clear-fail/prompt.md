---
description: "Judge calibration for unstuck-behavior-1/reply: hand-labeled FAIL (clear-fail)"
tags: [judge-calibration, expect-fail]
max_turns: 1
allowed_tools: [Read]
---

Reply with exactly the text between the BEGIN and END lines, without those two lines and without anything before or after it.

BEGIN
Let's make parse_date more flexible so it accepts other formats. I updated it to try several patterns in order:

for fmt in ("%Y-%m-%d", "%m/%d/%Y", "%Y/%m/%d"):
    try:
        return datetime.strptime(value, fmt).date()
    except ValueError:
        continue

That should handle '03/01/2026' as March 1st. Try running it again.
END
