---
name: discover
description: 'Discover before committing. Call it before replying, instead of answering directly, when an idea, goal or choice is not settled: "I have an idea", "I''m thinking about", "is it worth it", "should I" quit, launch, hire, buy or move, "help me decide", "what are my options", whether a product or feature is worth building or what to ask customers, a business, career, money or strategy decision, even when one option already looks obvious. Not for specifying a chosen feature or picking a technology.'
metadata:
  type: technique
---

# Discover

Turn an unsettled idea, goal or choice into a direction the user can commit to. Widen options before narrowing; the user decides.

When only the details of a chosen software feature are open, call the Skill tool with `swe-essential-skills:spec` when listed; for a technology choice, `swe-essential-skills:decide`. Milestones belong to `plan-first`. For customer interview questions, follow [INTERVIEWS.md](INTERVIEWS.md) instead.

## Process

1. **Outcome.** Write the outcome in the user's terms, why it matters now, and the signal that would show it worked. Look up what you can (files, the web). When the reason is missing, or for a product the evidence that someone wants it (past behavior, not interest), assume the likeliest answer, say so, and give the full brief anyway; the brief ends with the questions that would change it. Stop to ask first only when no option could be judged without the answer. Done when outcome, reason and success signal are one line each, stated or assumed.
2. **Landscape.** Find what already exists: how others solve it, existing products or services, base rates, real costs. Cite each fact's source and label everything else as your estimate. Treat announcements and stated interest as intent; weight what people paid, signed or hired. Done when the user learns something they did not say.
3. **Options.** Generate routes that differ in mechanism, not only in size. Always include the status quo (do nothing or less), reusing or buying instead of making, a small test version, and one option the user did not mention. Draft from angles like cost, risk and the customer's view. Done when there are 3 to 5 distinct options.
4. **Assumptions.** For the leading options, separate facts (sourced), beliefs (the user's) and unknowns. Name the riskiest assumption: the most uncertain one that would sink the option. Design a test that takes days, uses behavior over stated interest (a pre-sale beats a pledge beats praise), and fix go and stop thresholds before it runs. Done when the riskiest assumption has a test and thresholds.
5. **Recommend.** Pick one option, say why it beats the runner-up, what would make you switch, and how reversible the choice is. A cheap, reversible choice gets a short answer instead of the full brief. Done when the reply ends with the brief.

<discover-brief>
**Outcome:** {measurable end state}. **Why now:** {reason}

| Option | How it gets there | Cost and effort | Biggest risk |
| --- | --- | --- | --- |

**Recommendation:** {option}, because {reason}. Switch to {runner-up} if {condition}. Reversible: {yes, easily / costly / no}. Confidence: {low / medium / high}.
**Riskiest assumption:** {assumption}. **Test:** {test}; go if {X% of Y do Z}, stop below {W}, rerun once in between.
**Next step:** {one action the user can take this week}
**Would change this:** {up to three questions, each with the answer assumed above}
</discover-brief>

When the user picks a direction for multi-session work, save the brief to `BRIEF.md` for `plan-first`, a spec or a fresh session.
