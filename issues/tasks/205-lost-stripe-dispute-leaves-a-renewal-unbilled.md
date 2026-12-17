---
id: 205
title: Lost Stripe dispute leaves a renewal unbilled
status: in-progress
priority: medium
created: 2026-12-17T03:34:28.219139+06:00
updated: 2026-12-17T03:34:28.219139+06:00
tags:
    - stripe
    - gateway
    - disputes
class: standard
---

A renewal can stay unbilled after the customer wins a Stripe dispute over it. Security scan finding F293.

- QA task / plan: N/A (owner asked on 2026-12-17 to fix scan findings F238 and F293; no active QA plan).
- Subscription, order, customer: N/A. Reproduced on the local store with temporary renewals; the Stripe API was faked.
- URL: the ArraySubs Stripe webhook address, events charge.dispute.created and charge.dispute.closed.
- Steps: 1) Stripe takes a renewal's payment, but the order cannot be marked paid with it, for example because its total was edited. 2) The customer wins a dispute over the full amount.
- Expected: the renewal awaits payment again and the normal overdue steps continue, as after a full refund.
- Actual: ArraySubs keeps counting on the payment. The order stays On hold, its Pay page stays closed, the overdue sweeps skip it and the subscription stays Active.
- Cause: StripeWebhookEventsTrait::handleDisputeCreated() and handleDisputeResolved() only add notes. Mollie already lets go of such a renewal.

**Fixed in code 2026-12-17, not committed or deployed.** A dispute lost over the full amount now lets go of the renewal, the same way as a full refund. A bank debit that Stripe reports as lost at once counts too.

- An open dispute changes nothing on purpose: the store can still win it, and a renewal paid again meanwhile would be paid twice. Neither does a dispute over part of the amount.
- If Stripe cannot be reached, the event is refused and Stripe sends it again.
- Verified locally with and without Pro: lost, won, warning, partial, part refunded before, event sent twice, order cancelled by the merchant, normal paid renewal (only notes, as before), through both webhooks. Stripe still calls the payment succeeded afterwards, and it is not taken again.
- Test: arraysubs/workflow-scripts/tests/stripe-lost-dispute.php (12 checks).
- Left to do: deploy. A live check needs a Stripe test card that creates a dispute, on a renewal whose payment could not complete it.
