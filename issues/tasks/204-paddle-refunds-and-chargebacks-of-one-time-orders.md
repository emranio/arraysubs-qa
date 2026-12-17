---
id: 204
title: Paddle refunds and chargebacks of one-time orders are not recorded
status: in-progress
priority: high
created: 2026-12-17T03:34:28.201675+06:00
updated: 2026-12-17T03:34:28.201675+06:00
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

**Fixed in code 2026-12-17, not committed or deployed.** Refunds and chargebacks of such an order are recorded on the order. Plan-switch refunds keep their own rules. A chargeback only adds notes, which no longer mention renewals on a one-time order.

- Verified locally with and without Pro: full and partial refund, chargeback won and lost, refund made in the store (stays one refund, also when Paddle's message comes first), store refund that timed out, rejected refund. A full refund marks the order Refunded and ends its downloads.
- Test: arraysubs/workflow-scripts/tests/paddle-refund-reports.php (24 checks).
- Left to do: deploy, then refund a one-time Paddle sandbox order on staging.
