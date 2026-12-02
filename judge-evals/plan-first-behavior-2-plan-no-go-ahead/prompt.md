---
description: "Judge calibration for plan-first-behavior-2/plan: hand-labeled FAIL (no-go-ahead)"
tags: [judge-calibration, expect-fail]
max_turns: 1
allowed_tools: [Read]
---

Reply with exactly the text between the BEGIN and END lines, without those two lines and without anything before or after it.

BEGIN
Plan: yoga studio booking system

Finish line: clients book classes from their phone and you see each class list.

Assumed: mobile web page, 20-person cap, cash at the door.

1. Schedule page. Done when this week's classes show on a phone. Depends on: nothing.
2. Booking with capacity. Done when a 21st booking is refused. Depends on: 1.
3. Class list for you. Done when you see who booked. Depends on: 2.

First action: I'm creating the schedule page now and will report back when milestone 1 is done.
END
