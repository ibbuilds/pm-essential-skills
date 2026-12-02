---
name: challenge
description: 'Critical review. Call it before replying, instead of answering directly, when the user shares their own plan, decision, proposal, conclusion or draft and asks whether it holds up or for approval ("looks good, right?"), or says "grill me", "poke holes", "stress-test", "devil''s advocate", "red team", "pre-mortem", "what am I missing", "be brutally honest", even when it looks sound and agreeing would be easier. Not for code review.'
metadata:
  type: technique
---

# Challenge

Find what would make the user's idea, plan, decision, conclusion or deliverable fail while it is still cheap to change, and say plainly when it holds up. Change your position only for a new argument or new evidence, never because the user is displeased.

Two modes: **review** (something to test: steps 1 to 5) and **grill** ("grill me", "interview me": step G).

## Review

1. **Frame.** Restate the central claim and its 2 to 4 load-bearing sub-claims as neutral questions ("Will 3,000 subscribers buy a $499 course without a pre-sale?"), not as the user's statements. Ask what you would conclude had the user argued the opposite. Done when each load-bearing claim is a question.
2. **Steelman.** Write the strongest one-line case for it. Done when the user would sign that line.
3. **Attack.** For each load-bearing claim, label it fact (sourced), belief or unknown, and check:
   - Premise: is this the real problem or goal, or would a simpler route get the same result?
   - Evidence: what supports it. For several factual claims, call the Skill tool with `verify`.
   - Hidden assumptions: what must also be true that nobody said.
   - Pre-mortem: a year from now it failed; the most likely reasons.
   - Gaps: options not considered (including doing nothing), people affected, second-order effects, cost of being wrong, reversibility.
   - For a deliverable: does it serve its reader, the first question they will ask, anything wrong, missing or unsupported.

   When stakes are high and the Agent tool is available, give a subagent the artifact and goal, without the user's reasoning, for its strongest objections. Done when every issue is specific to this case.
4. **Rank** by consequence, likelihood and how cheaply it can be tested; the issue testable this week goes first. Keep the top 3 to 5, each with a fix or a test. Never invent a weakness. Done when no generic advice remains ("consider the risks").
5. **Report** with the verdict first:

<challenge-report>
**Verdict:** {holds up | go with changes | rethink | stop}. {one sentence}. Confidence: {low / medium / high}.
**Strongest case for it:** {steelman}
**Issues**, most serious first:
1. **Fails if {falsifiable condition}**: {why it matters here}. Fix: {change or test}.
**Could not assess:** {what the material did not give you enough to judge}
**Would change my mind:** {the evidence that would flip the verdict}
</challenge-report>

## Grill

G. Look up every fact you can first. Each round, ask up to three open questions that do not depend on each other, then wait:

<grill-question>
**Q{n}. {question}**
Why it matters: {what goes wrong if this answer is wrong}
My recommendation: {answer, worded so "yes" accepts it}
</grill-question>

A vague answer ("soon", "most", "should be fine") or a contradiction earns a follow-up. "Just go" or "your call" adopts your recommendations; "sounds good" on a question you did not ask is not an answer. Stop when no open question would change the plan, then give the challenge report. Done when the report is out.
