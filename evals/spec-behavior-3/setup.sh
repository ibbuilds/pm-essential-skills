#!/usr/bin/env bash
set -euo pipefail
cat > PLAN.md <<'PLAN'
# Plan: referral rewards for The Weekly Grain (approved)

Owner: Tom (founder). Approved by Tom on 1 December.

## Finish line
Paying subscribers bring in new paying subscribers through personal referral links, and we can see which links worked.

## Decisions (Tom)
1. Every paying subscriber gets a personal referral link on their account page.
2. A friend counts as referred only after their first paid month has gone through.
3. The referrer gets one free month the moment the friend signs up through the link.
4. Rewards are free months only; no cash, no gift cards.
5. There will be a cap on how many free months one person can earn per year. Tom has not decided the number.
6. Referral emails are sent by the subscriber themselves; we do not email friends on their behalf.

## Milestones
- M1 Spec agreed with Tom
- M2 Built and tested with ten subscribers
- M3 Announced in the newsletter
PLAN