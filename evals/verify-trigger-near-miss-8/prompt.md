---
description: "Blind near-miss: written without seeing the skill descriptions; the skill should stay silent"
tags: [trigger, verify, blind]
max_turns: 4
allowed_tools: [Read, Glob, Grep, Skill]
---

I just changed my function to return 0 early when the list is empty: def total(xs):
    if not xs:
        return 0
    return sum(xs)
Can you verify the change works?
