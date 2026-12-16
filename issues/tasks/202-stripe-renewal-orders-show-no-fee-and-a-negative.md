---
id: 202
title: Stripe renewal orders show no fee and a negative payout after a refund
status: closed
priority: medium
created: 2026-12-16T23:44:49.618747+06:00
updated: 2026-12-17T01:38:29.745166+06:00
started: 2026-12-17T00:24:24.302419+06:00
completed: 2026-12-17T01:38:29.745166+06:00
tags:
    - stripe
    - refunds
    - gateway
class: standard
---

On a renewal charged by ArraySubs, the order never gets the Stripe fee and payout. After a refund, the order then shows a negative payout, because the refund is taken off zero. The refund note also shows the total refunded so far as if it were the new refund.

- QA task / plan: N/A (found during the owner's staging retest on 2026-12-16; no active QA plan).
- Orders: #146869 (subscription #68293, refunded in the Stripe test dashboard) and #146628 (subscription #68315, refunded in the store). Renewals #146786, #146724, #146697, #146558 and #146140 were not refunded and show no fee or payout rows.
- Customer: ID 577, sqa-p1-block@example.com, role customer. Staff user: admin.
- URL: https://mirror-help.arrayhash.com/wp-admin/admin.php?page=wc-orders&action=edit&id=146869 (Edge, signed in as admin). Stripe is in test mode.
- Steps: 1) Let a Stripe subscription renew. 2) Open the renewal order: there is no Stripe Fee or Stripe Payout row. 3) Refund part of it in the store or in the Stripe dashboard.
- Expected: Stripe Fee and Stripe Payout as on an order paid at checkout, for example $7.31 less the fee and the refund. The note names the new refund's amount.
- Actual: "Stripe Payout: -$4.00" after a $4.00 refund of $7.31. After four refunds _stripe_fee is 0 and _stripe_net is -5.5. The notes of the three $0.50 refunds read $4.50, $5.00 and $5.50.
- Cause (from the code): WooCommerce Stripe saves the fee and payout with update_fees() when it handles the charge itself. ArraySubs creates and confirms the renewal PaymentIntent on its own (StripeRenewalPaymentTrait) and only saves the charge ID. The note uses the charge's amount_refunded, which is a running total.
- Not caused by the 2026-12-16 fixes: order #146628 showed "Stripe Payout: -$5.84" before they were deployed.
- Scope: display only. Amounts charged, refunds and subscription status are right.
- Fix idea: call update_fees() with the charge's balance transaction once a renewal is paid, and give the note the new refund's own amount.

[[2026-12-17]] Thu 00:24
**Fixed in code 2026-12-17, not committed or deployed.** ArraySubs now saves the Stripe fee and payout of a renewal when Stripe's charge.succeeded message arrives. Stripe works the fee out a few seconds after the charge (4 seconds on order #146850, whose message still had balance_transaction null), so a job asks again after 2 minutes and once more after an hour when it is not there yet. The refund note names the new refund's own amount.

- Older renewals without the two amounts are put right when Stripe reports their next refund. Other older renewals keep showing no fee or payout rows. Orders #146869 and #146628 keep their negative payout until then.
- Verified locally (real orders, real code of WooCommerce Stripe 11.3.0, Stripe API faked): 14 fee cases with and without Pro, the 30 earlier refund cases with Pro, and 16 of 16 right with both webhooks in parallel, half of them on older renewals. Order screen rows for a $30 renewal with a $10 refund: Stripe Fee -$1.17, Stripe Payout $18.83.
- Test: arraysubs/workflow-scripts/tests/stripe-refund-reports.php (22 checks).
- Left to do: deploy, then check on staging the fee and payout of the next automatic Stripe renewal, and after a small refund of an older renewal.

[[2026-12-17]] Thu 01:38
**Passed on staging 2026-12-17, after the deploy.**

- Automatic renewal: subscription #36938, order #146928, $9.00, charged 2026-12-16 19:37:06 UTC. The order has a Stripe fee of $0.56 and a payout of $8.44 without the queued retry.
- Older renewal: order #146869 showed a payout of -$5.50. After one more $0.50 refund in the Stripe test dashboard (#147149) it shows a fee of $0.51, the same as Stripe's page, and a payout of $0.80. The refund was recorded once and its note says $0.50.
- No new failed scheduled actions since the deploy (48,932 before and after).
- Not seen live: the retry job for a fee that is not ready yet. It is tested locally.
- Left as it is: order #146628 keeps its -$5.84 payout until it gets another refund.
