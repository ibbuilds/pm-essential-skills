#!/usr/bin/env bash
set -euo pipefail
cat > PLAN.md <<'PLAN'
# Plan: online class booking for Lotus Yoga (approved 2 Dec)

Owner: Maya (studio founder). Status: approved by Maya on 2 December.

## Finish line
Members book and cancel classes online instead of by WhatsApp; the front desk stops keeping the paper list.

## Decisions (Maya)
1. Members book from their phone. No app download.
2. Each class has a fixed capacity set by the teacher (usually 14 mats).
3. Members can cancel free of charge up to 12 hours before the class.
4. Late cancellations and no-shows get a fee. Amount not decided yet; Maya will check with her accountant.
5. Drop-in guests can book a single class without creating an account.
6. Every booking must show up in the member's history so teachers can see attendance per member.
7. Payments stay at the front desk for now; online payment is out of scope for this version.

## Milestones
- M1 Spec agreed with Maya
- M2 Built and tested with three teachers
- M3 Live for all classes
PLAN
