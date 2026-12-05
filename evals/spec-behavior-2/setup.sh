#!/usr/bin/env bash
set -euo pipefail
cat > SPEC.md <<'SPEC'
# Spec: online class booking (Lotus Yoga)

Status: approved by Maya on 4 December (version 1).

## Requirements
- R1. A member books a class from their phone browser; no app download.
- R2. Each class has a capacity set by its teacher; bookings stop when it is reached.
- R3. A member can cancel free of charge up to 12 hours before the class starts.
- R4. A cancellation inside 12 hours, or a no-show, is marked as late for the front desk to charge.
- R5. Teachers see the list of booked members for each of their classes.

## Out of scope
- Online payment.
- Recurring bookings.

## Acceptance
- A1. Given a class with 14 mats and 14 bookings, a 15th member sees "Class full" and cannot book.
- A2. Given a booking, cancelling 13 hours before the class frees the mat and records no late mark.
- A3. Given a booking, cancelling 2 hours before the class frees the mat and records a late mark.
SPEC
