---
id: 201
title: Partial refund made in the Stripe dashboard can be recorded twice
status: in-progress
priority: high
created: 2026-12-16T18:53:16.160767+06:00
updated: 2026-12-16T19:13:33.399938+06:00
started: 2026-12-16T18:58:50.740513+06:00
tags:
    - stripe
    - refunds
    - gateway
class: standard
---

Stripe sends the refund to two webhooks: the official Stripe plugin's and the ArraySubs secondary one, which ArraySubs sets up itself. When the ArraySubs one is processed first, the official plugin records the refund again. This is item 1 of #175, which was closed on 2026-12-15 without a retest.

- QA task / plan: N/A (owner asked on 2026-12-16 to check the other gateways for the Paddle refund error; no active QA plan).
- Affected subscription, order, customer: N/A. Reproduced on the local store with temporary orders and the real code of WooCommerce Stripe 11.3.0.
- URL: both Stripe webhook addresses, event charge.refunded.
- Steps: refund $10 of a $30 order in the Stripe dashboard and let the ArraySubs webhook be handled first. Expected: 1 refund, $10. Actual: 2 refunds, $20. A refund of half or more then makes the order fully refunded, which cancels the subscription.
- Counterexamples: official webhook first records it once; a refund made in WooCommerce is recorded once (staging order #146628).
- Cause (from the code): StripeRefundsTrait::syncExternalStripeRefundToWooCommerce() saves _stripe_refund_id on the refund only. The official plugin's duplicate check reads it from the order. Fix idea: save it on the order as well.

[[2026-12-16]] Wed 19:13
**Fixed in code 2026-12-16, not committed or deployed.** ArraySubs now takes WooCommerce Stripe's own refund lock, saves the latest refund ID on the order (what the official plugin checks) and counts the refunds again before recording. Stripe's current message format leaves the refund ID out, so ArraySubs reads the charge from Stripe. If Stripe cannot be reached, the webhook fails and Stripe sends it again.

- Both webhooks at the same moment, in two separate PHP processes, $15 of $30: old code 0 of 8 right (order fully refunded, subscription cancelled); new code 30 of 30 right, with either one first.
- 11 single cases also pass, same with and without Pro: two refunds, reports out of order, lock left behind by the official plugin, refund that fails later at the bank. The Stripe payout on the order is the same whichever webhook records the refund.
- The official plugin alone misses a dashboard refund made within 5 minutes of a store refund, because it leaves its lock behind. ArraySubs now records it.
- Test: arraysubs/workflow-scripts/tests/stripe-refund-reports.php (14 checks; fails on the old code).
- Left to do: deploy, then make a partial refund in the Stripe test dashboard for a staging order before closing.
