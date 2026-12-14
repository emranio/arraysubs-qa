---
id: 181
title: Cart shows a next charge after a fixed membership expires
status: open
priority: medium
created: 2026-12-14T13:07:35.426605+06:00
updated: 2026-12-14T13:07:35.426605+06:00
tags:
    - storefront
    - fixed-period
    - bug
class: standard
---

QA task, scheduled day and plan are N/A. Found during the pre-release smoke test on 2026-12-14 on the local site. Product #9624 "test" (Pro Fixed Period Membership). WordPress #1 admin, administrator, as the shopper. No subscription or order was created for this product.

Product #9624 bills 13.00$ every month, with a different renewal price of 123.00$ after 3 payments. It has an annual cutoff on 01-01 and "At period end" set to Expire (`_arraysubs_fixed_end_renewal = expire`).

In Chromium, add product #9624 to the cart on 2026-12-14 and open http://localhost:10013/cart-2/ (block cart). The line shows "Renewals: 13.00$ every month for the first 3 payments, then 123.00$ every month", "Next charge: January 14, 2027" and "Membership ends: January 1, 2027".

Expected: when the membership expires before the first renewal, the cart does not promise a renewal charge. Leave out the Next charge row (or say no renewal charge), and keep the renewal text consistent with the expiry. Actual: it shows a charge date 13 days after access ends, and a 3-payment renewal schedule that cannot happen.

Scope: the core Next charge row (`SubscriptionProducts/Services/Hooks.php` getSubscriptionCartItemData) and the Pro "Membership ends" row (`FixedPeriodMembership/Services/Hooks.php`) both exist in the last commit, so this is not a regression in the 2026-12-14 working tree. Check checkout, the order-received page and order emails for the same wording.
