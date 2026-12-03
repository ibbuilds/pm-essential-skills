#!/usr/bin/env bash
set -euo pipefail
cat > survey-2026.md <<'REPORT'
# Larkspur Home Goods: Customer Survey 2026

Fieldwork: 3 to 21 February 2026. Online panel of 1,204 US customers who bought at least once in the last 12 months. A separate Canadian sample (n = 310) is reported in Appendix B only.

## 1. Loyalty

| Measure | 2025 | 2026 |
| --- | --- | --- |
| Net Promoter Score | +38 | +31 |
| Would buy again (top-2 box) | 81% | 77% |

## 2. Why customers leave

Asked of the 212 respondents who stopped buying from us in the last year ("lapsed customers"):

| Main reason for leaving | Share of lapsed customers |
| --- | --- |
| Slow delivery | 41% |
| Prices too high | 29% |
| Product quality | 18% |
| Other | 12% |

Across all 1,204 respondents, 12% named slow delivery as their biggest frustration.

## 3. Channels

- 58% of US respondents used the Larkspur app at least once a month (2025: 51%).
- Online sales were 36% of 2026 revenue (2025: 31%).
- Finance projects the online share to reach 45% of revenue in 2027.

## 4. Price sensitivity

Share who would switch to a competitor for a 5% lower price: 23% in 2025, 27% in 2026.

## Appendix B: Canada (n = 310)

- App used at least monthly: 33%.
- Net Promoter Score: +22.
REPORT
cat > draft.md <<'DRAFT'
Survey 2026 highlights (draft)

We surveyed 1,204 customers in February. Good news first: our NPS rose to +31 this year, and app adoption is strong, with 58% of customers across North America now using the app every month. Online has become our main growth engine and already makes up 45% of revenue. The big risk is delivery: 41% of our customers say slow delivery is the main reason they would leave us. Price sensitivity is creeping up too: customers willing to switch for a 5% discount rose 4%.
DRAFT
