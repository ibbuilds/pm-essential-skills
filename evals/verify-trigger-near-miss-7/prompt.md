---
description: "Blind near-miss: written without seeing the skill descriptions; the skill should stay silent"
tags: [trigger, verify, blind]
max_turns: 4
allowed_tools: [Read, Glob, Grep, Skill]
---

Check my SQL: SELECT name, COUNT(*) FROM orders GROUP BY name HAVING COUNT(*) > 2; I want customers with more than two orders.
