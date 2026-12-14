---
id: 192
title: Neve shows the base billing period beside the tier price in classic cart
status: closed
priority: medium
created: 2026-12-14T17:47:24.237033+06:00
updated: 2026-12-14T18:09:37.560362+06:00
started: 2026-12-14T18:09:00.980066+06:00
completed: 2026-12-14T18:09:37.560362+06:00
class: standard
---

QA task 4 (2026-12-14). Plan: qa/storefront-theme-matrix-2026-12-14-1733/plan.md.
Subscription / order IDs: N/A. Chromium logged-out guest, no WordPress customer ID. Neve 4.2.21, desktop and mobile.
Route: http://localhost:10013/storefront-theme-qa-1733/ (configured WooCommerce Cart for the reproduction).

1. Select the Six months tier on http://localhost:10013/product/tier-demo-barista-classes/ and add two units to the cart.
2. Open the classic cart under Neve and compare the selected tier, renewal interval and Price column.

Expected: The Price cell shows the unit amount. The six-month schedule appears under the product name.
Actual: The Price cell shows 100.00$ / month, while Renewals under the product name correctly shows 200.00$ every 6 months. A recurring bundle also shows a period and a crossed-out base price in the Price cell.
Proof: qa/storefront-theme-matrix-2026-12-14-1733/results/neve/commerce-neve-configured-classic-cart-mobile.jpg. Neve applies show_crossed_regular_price_on_cart at priority 10 and returns the product's get_price_html(), which includes its original period.
Scope: The same configured guest cart shows a number-only unit price in Astra and OceanWP. The classic checkout row uses the correct subtotal in Neve. This was observed as a display issue.

Fix verification on LocalWP. The classic cart price shows the purchased tier unit amount. The six-month renewal stays under the name on Neve and Astra at both widths. Evidence is in storefront-theme-fixes-2026-12-14-1752/results/ and verify-192.log.
