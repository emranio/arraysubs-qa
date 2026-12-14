---
id: 187
title: Related Subscriptions pushes order details past the mobile viewport
status: closed
priority: medium
created: 2026-12-14T17:42:34.628038+06:00
updated: 2026-12-14T18:02:02.350678+06:00
started: 2026-12-14T18:00:45.062228+06:00
completed: 2026-12-14T18:02:02.350677+06:00
tags:
    - storefront
    - my-account
    - theme
    - mobile
class: standard
---

**Visual QA task:** #3 Customer account routes, subscription views and action forms. Scheduled December 14, 2026 (UTC+06:00). Plan: [Storefront theme compatibility](../../storefront-theme-matrix-2026-12-14-1733/plan.md).

**Affected records:** Order #36215, subscription #36216. Existing local demo under WordPress user #1, login admin, administrator/demo member. Account was opened in an isolated signed local Chromium session. No order or subscription state was changed.

**Route:** http://localhost:10013/my-account/view-order/36215/

**Reproduction**
1. Activate Twenty Twenty-Five 1.5 or GeneratePress 3.6.1 on LocalWP.
2. Open order #36215 from My Account → Orders at 390 × 844 px.
3. Scroll to Related Subscriptions and inspect the Total column.

**Expected** The Related Subscriptions table fits the account content or scrolls inside its own area. The whole page should retain a 390 px scroll width and the Total column should be reachable within the order area.

**Actual** The table extends past the right edge. Twenty Twenty-Five widens the document to 435 px and clips the Total column from the initial view. GeneratePress widens it to 416 px. Chromium measured a 386 px table beginning at 30 px on GeneratePress.

**Evidence:** [Twenty Twenty-Five mobile](../../storefront-theme-matrix-2026-12-14-1733/results/twentytwentyfive/account-demo-order-detail-390.jpg), [GeneratePress mobile](../../storefront-theme-matrix-2026-12-14-1733/results/generatepress/account-demo-order-detail-390.jpg), and each theme's `observations.jsonl`.

**Scope:** The same order at 1440 px fits. Astra, Kadence, Blocksy and OceanWP measured no order-detail overflow at 390 px. This is the `.arraysubs-order-subscriptions table.order_subscriptions` table on WooCommerce order details. The Related Orders table tracked in #146 belongs to the subscription detail route.

Fix verification on LocalWP. Related Subscriptions fits the order detail viewport and the Total column stays visible on Twenty Twenty-Five and GeneratePress at both widths. Evidence is in storefront-theme-fixes-2026-12-14-1752/results/ and verify-187.log.
