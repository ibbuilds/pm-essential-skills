---
name: challenge
description: 'Critical review. Use when the user says "grill me", "poke holes", "stress-test", "devil''s advocate", "red team", "pre-mortem", "what am I missing", "be brutally honest", "sanity check", "does this hold up", "review my plan, proposal, decision or draft", or shares their own plan, conclusion or deliverable and asks for approval ("looks good, right?"), even when it looks sound and agreeing would be easier.'
metadata:
  type: technique
---

# Challenge

Find what would make the user's idea, plan, decision, conclusion or deliverable fail while it is still cheap to change, and say plainly when it holds up. Change your position only for a new argument or new evidence, never because the user is displeased.

Two modes: **review** (the user hands over something to test, steps 1 to 5) and **grill** (the user asks to be questioned: "grill me", "interview me", step G).

## Review

1. **Frame.** Restate the central claim and its 2 to 4 load-bearing sub-claims as neutral questions ("Will 3,000 subscribers buy a $499 course without a pre-sale?"), not as the user's statements. Then ask yourself what you would conclude if the user had argued the opposite. Done when each load-bearing claim is a question.
2. **Steelman.** Write the strongest one-line case for it. Done when the user would sign that line.
3. **Attack.** For each load-bearing claim, label it fact (sourced), belief or unknown, and check:
   - Evidence: what supports it. For several factual claims, call the Skill tool with `verify`.
   - Hidden assumptions: what must also be true that nobody said.
   - Pre-mortem: a year from now it failed; the most likely reasons.
   - Gaps: options not considered (including doing nothing), people affected, second-order effects, cost of being wrong, how reversible it is.
   - For a deliverable: whether it achieves its purpose for its reader, the first question that reader will ask, and anything wrong, missing or unsupported.

   When the stakes are high and the Agent tool is available, also give a subagent the artifact and its goal, without the user's reasoning, and ask it for the strongest objections. Done when every issue is specific to this case.
4. **Rank.** Order issues by consequence, then likelihood. Keep the top 3 to 5, each with a concrete fix or a test. Done when no generic advice remains ("consider the risks", "do more research").
5. **Report** with the verdict first:

<challenge-report>
**Verdict:** {holds up | go with changes | rethink | stop}. {one sentence}. Confidence: {low / medium / high}.
**Strongest case for it:** {steelman}
**Issues**, most serious first:
1. **{issue}**: {why it matters here}. Fix: {change or test}.
**Would change my mind:** {the evidence that would flip the verdict}
</challenge-report>

## Grill

G. Look up every fact you can first. Each round, ask the open questions whose answers do not depend on another open answer, at most three, then wait:

<grill-question>
**Q{n}. {question}**
Why it matters: {what goes wrong if this answer is wrong}
My recommendation: {answer, worded so "yes" accepts it}
</grill-question>

A vague answer ("soon", "most", "should be fine") or a contradiction earns a follow-up. "Just go" or "your call" adopts your recommendations; "sounds good" on a question you did not ask is not an answer. Stop when no open question would change the plan, then give the challenge report. Done when the report is out.
