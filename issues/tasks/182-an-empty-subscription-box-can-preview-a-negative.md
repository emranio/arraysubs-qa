---
id: 182
title: An empty subscription box can preview a negative tier total
status: closed
priority: medium
created: 2026-12-14T16:26:36.216708+06:00
updated: 2026-12-14T16:26:36.216708+06:00
tags:
    - storefront
    - tiered-pricing
    - subscription-box
class: standard
---

QA task ID, scheduled day and plan path are N/A. Found during feature verification on 2026-12-14 in an isolated local WordPress install. Subscription and order IDs are N/A. Guest in Chromium with no account. User ID, login and email are N/A.

Open http://localhost:10013/?product=coffee-box&arraysubs_direct=checkout&arraysubs_tier=cfc8ceb9-b1b2-4190-a835-f8100fb6738d on test box #24 with a two-cycle tier and a fixed $4 discount. Inspect the total before choosing items.

Expected an empty selection to show $0.00 without savings. The empty builder showed a negative $4 total and savings. The issue was specific to the fixed amount preview. An order was never placed at this price.

Fixed the preview and added a regression case. Retested in Chromium through the product page and direct link. The empty total is $0.00 and one $20 item with a 10% box discount gives $32.00 after the tier discount. Invalid nonempty selections are still blocked.
