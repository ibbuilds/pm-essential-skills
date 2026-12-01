---
name: explore
description: 'Explore before committing. Use when an idea, goal or non-technical choice is not settled yet: "I have an idea", "I''m thinking about", "should I", "is it worth it", "help me decide", "what are my options", "brainstorm", "how could we", "what would it take", a business, career, money or strategy decision, even when one option already looks obvious. Not for software features (spec) or technology choices (decide).'
metadata:
  type: technique
---

# Explore

Turn an unsettled idea, goal or choice into a direction the user can commit to: why it matters, what else could get them there, what has to be true, and the cheapest next step. Widen the options before narrowing them; the user makes the call.

For a software feature with open product decisions, call the Skill tool with `swe-essential-skills:spec` when it is listed; for a technology choice, `swe-essential-skills:decide`. Turning a chosen direction into milestones belongs to `plan-first`.

## Process

1. **Outcome.** Write the outcome the user wants in their terms, why it matters now, and the signal that would show it worked. Look up what you can (files, the web) before asking. If the outcome itself is unclear, ask one round of up to three questions, each with your recommended answer worded so "yes" accepts it, and wait. Done when outcome, reason and success signal are one line each.
2. **Landscape.** Find what already exists: how others solve this, products or services that do it, base rates, real costs. Cite each fact's source and label everything else as your estimate. Done when the user learns at least one thing they did not tell you.
3. **Options.** Generate routes that differ in mechanism, not only in size. Always include the status quo (do nothing or less), reusing or buying instead of making, a small test version, and one option the user did not mention. Draft them from different angles (cost, speed, risk, the customer's view), then drop near-duplicates. Done when there are 3 to 5 distinct options.
4. **Assumptions.** For the leading options, separate facts (sourced), beliefs (the user's) and unknowns. Name the riskiest assumption: the most uncertain one that would sink the option. Design a test that takes days, uses past behavior over stated interest (a pre-sale beats a pledge, a pledge beats praise), and set the pass threshold before it runs. Done when the riskiest assumption has a test and a threshold.
5. **Recommend.** Pick one option, say why it beats the runner-up, what would make you switch, and how reversible the choice is. A cheap, reversible choice gets a short answer instead of the full brief. Done when the reply ends with the brief.

<explore-brief>
**Outcome:** {measurable end state}. **Why now:** {reason}

| Option | How it gets there | Cost and effort | Biggest risk |
| --- | --- | --- | --- |

**Recommendation:** {option}, because {reason}. Switch to {runner-up} if {condition}. Reversible: {yes, easily / costly / no}. Confidence: {low / medium / high}.
**Riskiest assumption:** {assumption}. **Test:** {test}; go if {threshold set now}.
**Next step:** {one action the user can take this week}
</explore-brief>

When the user picks a direction and the work will span sessions, save the brief to `BRIEF.md` so `plan-first`, a spec or a fresh session can start from it.
