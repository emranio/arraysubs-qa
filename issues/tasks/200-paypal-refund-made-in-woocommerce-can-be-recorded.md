---
id: 200
title: PayPal refund made in WooCommerce can be recorded twice
status: in-progress
priority: high
created: 2026-12-16T18:53:16.147104+06:00
updated: 2026-12-16T23:53:06.299963+06:00
started: 2026-12-16T18:58:50.722187+06:00
tags:
    - paypal
    - refunds
    - gateway
class: standard
---

The same kind of error as #198. PayPal's refund ID is logged but never saved with the WooCommerce refund, so the store recognises its own refund only by a 5-minute, single-use guard.

- QA task / plan: N/A (owner asked on 2026-12-16 to check the other gateways for the Paddle refund error; no active QA plan).
- Affected subscription, order, customer: N/A. PayPal is off on staging, so this was reproduced on the local store with temporary orders and a faked PayPal API.
- URL: PayPal webhook address, event PAYMENT.SALE.REFUNDED.
- Steps A: refund $5 and then $7 of a $30 PayPal order before PayPal's first message arrives, then deliver both messages. Expected: 2 refunds, $12. Actual: 3 refunds, $19.
- Steps B: refund $15 of a $30 order and deliver PayPal's message more than 5 minutes later (slow delivery or a retry). Expected: 1 refund, $15. Actual: 2 refunds, $30, order Refunded and subscription Cancelled.
- Counterexample: one refund whose message arrives within 5 minutes is recorded once.
- Cause (from the code): PayPalRefundsTrait::processGatewayRefund() and PayPalWebhooksTrait::handleRefundCreated(). Fix idea: save the PayPal refund ID on the WooCommerce refund, then match by ID.
- To confirm in the PayPal sandbox: if PayPal reports the amount as a negative number, a refund made in the PayPal dashboard is noted but not recorded (reproduced with -10.00).

[[2026-12-16]] Wed 19:13
**Fixed in code 2026-12-16, not committed or deployed.** The PayPal refund ID is now saved with the WooCommerce refund, and PayPal's reports are matched by that ID. The sync guard is only used until the ID is saved. Amounts are read without their sign, so dashboard refunds are recorded whether PayPal sends 10.00 or -10.00.

- Verified locally (real WooCommerce orders and refunds, PayPal API faked): 9 cases, same result with and without Pro.
- Correction: with negative amounts the old code could not create the duplicate, it recorded nothing. With positive amounts it duplicated. Which sign PayPal sends is still not confirmed; both now work.
- Test: arraysubs/workflow-scripts/tests/paypal-refund-reports.php (11 checks; fails on the old code).
- Left to do: a PayPal sandbox check. PayPal is off on staging and has no webhook ID.

[[2026-12-16]] Wed 23:53
**Not retested on staging 2026-12-16.** PayPal is switched off there and has no webhook ID. The fix is deployed and tested locally only. Left to do: turn PayPal on with a sandbox webhook ID, then make one store refund and one refund in the PayPal sandbox dashboard.
