---
id: 189
title: OceanWP clips account order and download actions on mobile
status: closed
priority: medium
created: 2026-12-14T17:43:06.062591+06:00
updated: 2026-12-14T18:05:00.404518+06:00
started: 2026-12-14T18:03:17.775917+06:00
completed: 2026-12-14T18:05:00.404517+06:00
tags:
    - storefront
    - my-account
    - theme
    - mobile
class: standard
---

**Visual QA task:** #3 Customer account routes, subscription views and action forms. Scheduled December 14, 2026 (UTC+06:00). Plan: [Storefront theme compatibility](../../storefront-theme-matrix-2026-12-14-1733/plan.md).

**Affected records:** subscription #36216 and related order #36215 are examples. The same clipping affected subscription details #36192, #36200 and #36208. Existing local demo under WordPress user #1, login admin, administrator/demo member. Authenticated isolated Chromium session with no account action submitted.

**Routes:** http://localhost:10013/my-account/downloads/, http://localhost:10013/my-account/orders/ and http://localhost:10013/my-account/as-view-subscription/36216/

**Reproduction**
1. Activate OceanWP 4.2.9.
2. Open the routes above on a 390 × 844 px viewport.
3. Inspect the right edges of the Downloads table, the Orders list and the Related Orders table inside the bundle detail.

**Expected** Downloads and order actions remain fully readable and accessible on mobile. A table may adapt or scroll in its own contained area.

**Actual** The Download action column extends out of the initial view, the Orders row View buttons are clipped, and only part of the View button is shown in Related Orders. Browser measurements reported 181 px of document overflow in Downloads, 49 px in Orders and 23 px on each of the four seeded subscription details. The shipping-address modal itself fit inside the viewport.

**Evidence:** [Downloads mobile](../../storefront-theme-matrix-2026-12-14-1733/results/oceanwp/account-demo-downloads-390.jpg), [Orders mobile](../../storefront-theme-matrix-2026-12-14-1733/results/oceanwp/account-demo-orders-390.jpg), [Bundle details mobile](../../storefront-theme-matrix-2026-12-14-1733/results/oceanwp/account-demo-detail-bundle-390.jpg), [measurements](../../storefront-theme-matrix-2026-12-14-1733/results/oceanwp/observations.jsonl).

**Scope:** This occurred under OceanWP and crosses WooCommerce-native and ArraySubs account tables. Astra renders responsive rows on those same routes at 390 px. The separate order-detail Related Subscriptions table fit on OceanWP. The earlier issue #146 tracks the subscription Related Orders table alone and is left unchanged.

Fix verification on LocalWP. Orders, Downloads and subscription Related Orders show reachable actions without page overflow on OceanWP and Astra at both widths. Evidence is in storefront-theme-fixes-2026-12-14-1752/results/ and verify-189.log.
