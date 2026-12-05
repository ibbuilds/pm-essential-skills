---
name: plan-first
description: 'Plan before work. Call it before replying, instead of answering directly, when the user asks for something that takes several steps (building an app, site or system, a launch, an event, a move, a project or roadmap, a research effort, a long document) without an agreed plan and finish line, or says "break this down", "where do I start", "what are the steps", "what''s the order of things", "make a plan", even when it looks clear enough to start. Not for testing an existing plan (challenge).'
metadata:
  type: technique
---

# Plan first

Agree the finish line before doing the work. Skip this when the request names what to change and what done looks like, when the user hands over a concrete plan to run, and for the next step of already agreed work.

Route first:
- The goal itself is unsettled (whether to do it, which direction): call the Skill tool with `discover`.
- The user wants an existing plan tested or to be grilled on it: call the Skill tool with `challenge`.
- The user wants the behavior of a chosen feature written down (spec, PRD, requirements): call the Skill tool with `spec`. To split a spec into tickets, call `swe-essential-skills:tickets` when listed.
- A `BRIEF.md` from `discover` exists: start from it.

## Process

1. **Read what exists**: the request, any brief or file the user points to, the documents or code around it. Look up every fact you can instead of asking. Done when you know which decisions are still open.
2. **Ask**, unless the request gives the budget, audience and scope: then assume the rest (tools, platform), park those decisions and go to step 3. Ask about the open decisions that would hurt most if wrong and do not depend on each other, at most three per round, then wait, ending the round with: "Or say 'just go' and I'll use my recommendations."

   <question-template>
   **Q{n}. {the question}**
   Why it matters: {what goes wrong if this answer is wrong}
   My recommendation: {the answer you would pick, worded so "yes" accepts it}
   </question-template>

   A contradiction or a vague word ("soon", "should be fine") earns a follow-up. "Just go" or "your call" adopts your recommendations. Done when every decision is settled or deliberately parked.
3. **Present the plan** and ask "Go ahead?". Work begins when the user says go.

   <plan-template>
   **Finish line:** {checkable end state, who judges it done}{, date if one exists}

   | # | Milestone | Done when | Needs |
   | --- | --- | --- | --- |
   | M1 | {a state of the world, not an activity} | {verifiable condition} | none |

   **First action:** {the first concrete step on M1}
   **Out:** {what is left out, and what brings it back}
   **Biggest risk:** {the unknown most likely to move the finish line, and how to defuse it}

   | # | Decision | Answer | Settled or parked |
   | --- | --- | --- | --- |
   </plan-template>

   Cut scope to fit a fixed budget, not the date. Put the riskiest milestone as early as its dependencies allow and say which milestones can run in parallel. Done when every milestone has a done condition and its dependencies, and the reply ends with "Go ahead?".
4. **Save it** when the work spans more than one session and the user approves: write `PLAN.md` with each milestone as a `- [ ]` line, so a fresh session can start from it. While executing, tick milestones off and tell the user when evidence changes the plan.
