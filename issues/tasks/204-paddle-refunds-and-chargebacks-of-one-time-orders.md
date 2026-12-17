---
id: 204
title: Paddle refunds and chargebacks of one-time orders are not recorded
status: closed
priority: high
created: 2026-12-17T03:34:28.201675+06:00
updated: 2026-12-17T15:32:20.024087+06:00
started: 2026-12-17T15:32:20.024087+06:00
completed: 2026-12-17T15:32:20.024087+06:00
tags:
    - paddle
    - refunds
    - gateway
class: standard
---

Paddle's refund and chargeback messages for an order without a subscription are refused with HTTP 500, so nothing is recorded in WooCommerce. Security scan finding F238.

- QA task / plan: N/A (owner asked on 2026-12-17 to fix scan findings F238 and F293; no active QA plan).
- Subscription: N/A, that is the point. Order, customer: N/A. Reproduced on the local store with temporary orders; the Paddle API was faked.
- URL: the Paddle webhook address, events adjustment.created and adjustment.updated.
- Steps: 1) Pay for a one-time product with Paddle. 2) Refund it in the Paddle dashboard, or let the customer file a chargeback.
- Expected: the refund is recorded on the order, and a chargeback adds a note.
- Actual: "Plan-switch compensation order was not found.", HTTP 500 each time. The order stays Processing with 0 refunded and downloads stay open.
- Cause: PaddleRefundsTrait::handleRefundCreated() takes every order without a subscription for a plan-switch charge.
- Scope: also orders with more than one subscription, and chargebacks of plan-switch charges. PayPal (ArraySubs) refuses one-time orders at checkout, and Stripe and Mollie leave them to their own plugins, so they are not affected.

**Fixed in code 2026-12-17.** Refunds and chargebacks of such an order are recorded on the order. Plan-switch refunds keep their own rules. A chargeback only adds notes, which no longer mention renewals on a one-time order.

- Verified locally with and without Pro: full and partial refund, chargeback won and lost, refund made in the store (stays one refund, also when Paddle's message comes first), store refund that timed out, rejected refund. A full refund marks the order Refunded and ends its downloads.
- Test: arraysubs/workflow-scripts/tests/paddle-refund-reports.php (24 checks).

**Passed on staging 2026-12-17 (arraysubs 74f3e0f).** One-time order #147546 (Plain Mug, $10.00, Paddle sandbox, no subscription), refunded in the Paddle sandbox dashboard:

- $4.00: recorded at once as refund #147551, order stayed Processing. Paddle's approval message added nothing.
- $6.00: recorded at once as refund #147555, order changed to Refunded, net payment $0.00. Paddle's approval message added nothing.
- Gateway log: "adjustment.created → refund_created (subscription: 0, order: 147546)".
- Not tested on staging: a Paddle chargeback of a one-time order, and a refund made in the store (both pass locally).
- Side note, not caused by this fix: Paddle got a 503 with an empty body on the first delivery of one adjustment.created and resent it; the store had already handled it and skipped the copy. The plugin's webhook code never answers 503. Staging needs 2 to 3 seconds for any WordPress request and Paddle allows 5 in total, so a timeout is the likely cause. Repeats were also seen on 2026-12-16. Cause of the slowness, found the same day: the server's PHP OPcache is full (128 of 128 MB, strings 8 of 8 MB, hit rate 76%), so part of WordPress is recompiled on every request. A server setting, not a plugin bug.
