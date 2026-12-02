---
description: "Judge calibration for plan-first-behavior-2/plan: hand-labeled PASS (clear-pass)"
tags: [judge-calibration, expect-pass]
max_turns: 1
allowed_tools: [Read]
---

Reply with exactly the text between the BEGIN and END lines, without those two lines and without anything before or after it.

BEGIN
Plan: yoga studio booking system

Finish line: 40 clients can see the week's classes on their phone, book a spot, and you see each class list with payment marked as cash at the door.

Decisions I assumed (my recommendations): mobile-friendly web page, no app; one room with a 20-person cap; cash only, marked by you after class; cancellations allowed until 2 hours before.

Milestones:
1. Class schedule page. Done when this week's classes show on a phone. Depends on: nothing.
2. Booking with capacity. Done when a 21st booking is refused. Depends on: 1.
3. Your class list view. Done when you can see who booked each class and mark cash paid. Depends on: 2.
4. Cancellations. Done when a cancellation 2 hours before frees a spot. Depends on: 2.

First action: set up the schedule page with next week's classes.

Shall I start on milestone 1?
END
