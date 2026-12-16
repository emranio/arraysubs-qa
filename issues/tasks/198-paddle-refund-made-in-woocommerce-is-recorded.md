---
id: 198
title: Paddle refund made in WooCommerce is recorded twice when Paddle approves it
status: closed
priority: high
created: 2026-12-16T18:34:50.118997+06:00
updated: 2026-12-16T23:46:41.558566+06:00
started: 2026-12-16T18:40:08.343902+06:00
completed: 2026-12-16T23:46:41.558565+06:00
tags:
    - paddle
    - refunds
    - gateway
class: standard
---

A refund issued from the store is sent to Paddle once, but WooCommerce ends up with two refunds. If the first refund was half of the order or more, the order reads as fully refunded, which cancels the subscription.

- QA task / plan: N/A (gateway check requested by the owner after the 2026-12-16 deployment; no active QA plan).
- Subscription: #114213 (Active, Digital Magazine, $49.00 a year). Order: #114212.
- Customer: ID 3256, daniel.ortiz@example.com, role customer. Staff user: admin.
- URL: https://mirror-help.arrayhash.com/wp-admin/admin.php?page=wc-orders&action=edit&id=114212 (Edge, signed in as admin). Paddle is in test mode.
- Steps: 1) Open the order and select Refund. 2) Enter 1.00 on the line and select "Refund $1.00 via Paddle (ArraySubs)". 3) Wait about 10 minutes for Paddle to approve the refund.
- Expected: one refund of $1.00, net payment $48.00, one Refunded order email.
- Actual: two refunds of $1.00, "Amount already refunded: -$2.00", net payment $47.00, and a second Refunded order email. Paddle refunded $1.00.
- Proof: refund #146876 at 6:19 PM by admin; webhook adjustment.created processed 12:19:38 UTC and correctly skipped; refund #146885 at 6:30 PM by System, "Refunded at Paddle (reference: adj_01m9zcpbpk6pgdwhdmba6hm6ex)", with the order note "External refund from Paddle - Adjustment: adj_01m9zcpbpk6pgdwhdmba6hm6ex, Amount: 100 USD".
- Cause (from the code): TwoWaySyncGuard is cleared by adjustment.created, so adjustment.updated (approval) counts as an external refund. ExternalRefundRecorder looks for the adjustment ID on the WooCommerce refunds, but recordPaddleRefundFenceResult() stores it only in the order's refund fence.
- Not caused by the 2026-12-16 changes: the guard and the recorder are older code.
- Also wrong: the order note shows the amount in cents ("100 USD" for $1.00).
- Counterexample: a Stripe prorated refund the same day ($5.84, order #146628, subscription #68315) was recorded once.
- Left as it is: refund #146885 is still on the order.

[[2026-12-16]] Wed 18:53
**Fixed in code 2026-12-16, not committed or deployed.** PaddleRefundsTrait::handleRefundCreated() now recognises the store's own refund by the adjustment ID saved with the refund attempt, however often or late Paddle reports it. The sync guard only covers a report that arrives before that ID is saved.

- Also fixed: a chargeback or dashboard refund reported within 5 minutes of a store refund was skipped as an echo; dashboard refunds added their notes twice; note amounts were in cents; a refund Paddle rejects now adds an order note.
- Verified locally (real WooCommerce orders and refunds, Paddle API faked): 10 cases, same result with and without Pro. Before the fix, a half refund left the order fully refunded and the subscription cancelled.
- Test: arraysubs/workflow-scripts/tests/paddle-refund-reports.php (16 checks; fails on the old code).
- Left to do: deploy, then repeat the steps above on staging before closing. Refund #146885 must be deleted by hand.

[[2026-12-16]] Wed 23:46
**Passed on staging 2026-12-16, after the deploy.** Order #114212: a $1.00 refund from the order screen (#147063, 17:33:02 UTC, adjustment adj_01m9zymej8vqez9nhqxxc9v3nx). Paddle sent adjustment.created at 17:33:09 and the approval, adjustment.updated, at 17:40:07. Both show as processed in the webhook log. WooCommerce still has that one refund, with no second note or email.

- Left as it is: the earlier duplicate, refund #146885, is still on the order and has to be deleted by hand. Until then the order shows $3.00 refunded; Paddle refunded $2.00.
