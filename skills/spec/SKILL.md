---
name: spec
description: 'Product spec. Call it before replying, instead of answering directly, when the user has decided what to build or change and wants its behavior written down, or an agreed spec changed: "write the spec", "PRD", "requirements", "acceptance criteria", "what exactly should it do", "turn the approved plan into a spec", "add X to the spec", even when the plan looks detailed enough to copy. Not for whether to build it (discover), technology or schema, or reviewing a finished spec (challenge).'
metadata:
  type: technique
---

# Spec

A spec says what the product does for the people who use it, in the founder's words, so it can be built and checked without guessing. The founder decides the product. You write down their decisions and surface what they have not decided; you never settle it for them.

Route first:
- Whether to build it at all: call the Skill tool with `discover`. Steps and milestones: `plan-first`. Testing a finished spec: `challenge`.
- Technology, architecture, data model or API: when the Skill tool lists `swe-essential-skills:architecture`, call it after the spec is approved. To split an approved spec into tickets, `swe-essential-skills:tickets` when listed.

## Process

1. **Collect the decisions.** Read the plan, brief, notes or existing spec. List each decision with where it came from. Done when every requirement you will write traces to a decision, or is marked as your proposal.
2. **Cross-check.** Test each decision against every other one and against the finish line, for each kind of user and each moment: before, during and after the main action, and when it fails. A conflict is two decisions that cannot both hold for some user or moment (guests book without an account, yet every booking must show in a member's history). A gap is a state nobody decided: full, cancelled, expired, duplicate, abused, undecided amounts. Done when each conflict and gap is named with the decisions involved.
3. **Write `SPEC.md`** from the template. Leave out technology, schemas, endpoints and libraries; engineering chooses them later. An undecided value stays open, never a default you picked. Done when every failure case you found has an acceptance line.
4. **Change an approved spec** without rewriting it: keep approved lines word for word unless the change touches them, add the new requirements and acceptance, and add a change-log row marked proposed. The approved version stays approved; the change waits for the founder. Done when only the affected lines differ.
5. **Reply** with the conflicts and open questions that block building, most serious first, then ask the founder to approve or correct. Silence, "looks good" about something else, or your own recommendation is not approval. Done when the reply ends with that question.

<spec-template>
# Spec: {feature}
**Status:** {draft | version N approved by {founder} on {date}}{; change {n} proposed, awaiting {founder}}
**Goal:** {what changes for whom, from the plan}

## Requirements
- R1. {observable behavior} (source: {decision})

## Acceptance
- A1. Given {situation}, when {action}, then {outcome}. (R1)
- A2. {failure or edge case}

## Out of scope
- {item}, until {what would bring it back}

## Open questions
1. **{conflict or gap}** ({decisions involved}). Options: {a} / {b}. Recommendation: {a, worded so "yes" accepts it}.

## Changes
| # | Date | Change | Status |
| --- | --- | --- | --- |
</spec-template>
