---
id: 190
title: Kadence native side cart leaves regular product quantities below the title
status: closed
priority: low
created: 2026-12-14T17:46:03.589276+06:00
updated: 2026-12-14T18:06:05.958991+06:00
started: 2026-12-14T18:05:08.227241+06:00
completed: 2026-12-14T18:06:05.95899+06:00
class: standard
---

QA task 4 (2026-12-14). Plan: qa/storefront-theme-matrix-2026-12-14-1733/plan.md.
Subscription / order IDs: N/A. QA guest, no WordPress customer ID.
Browser: Chromium, logged out, LocalWP, Kadence 1.6.0.2, desktop width 1440 and mobile width 390. Native slide cart enabled on both header layouts.
Route: http://localhost:10013/shop/

1. Add the Barista Classes tier at quantity 2, Dog Treat Bundle at quantity 1 and Balancing Toner at quantity 3.
2. Open the cart icon in the header.
3. Compare how the regular product and subscriptions show their quantities.

Expected: In a narrow drawer without thumbnails, the count appears beside every product name.
Actual: Subscription lines show "2 × Tier Demo · Barista Classes" and "1 × Tier Demo · Dog Treat Bundle". The same drawer hides the regular product thumbnail, but shows "3 × 20.00$" underneath Balancing Toner and leaves the count off its title.
Proof: qa/storefront-theme-matrix-2026-12-14-1733/results/kadence/commerce-drawer-mobile-native.jpg and commerce-drawer-desktop-native.jpg.
Scope: Reproduced in the native Kadence drawer. At 390px the WooCommerce Mini-Cart block correctly puts the regular product count beside the title in Kadence.

Fix verification on LocalWP. Native Kadence side carts place quantities next to linked and unlinked product names on desktop and mobile. Evidence is in storefront-theme-fixes-2026-12-14-1752/results/ and verify-190.log.
