---
id: 185
title: Store credit purchase button loses styling in the Twenty Twenty-Five product template
status: closed
priority: low
created: 2026-12-14T17:40:21.116581+06:00
updated: 2026-12-14T17:54:26.368111+06:00
started: 2026-12-14T17:54:12.455741+06:00
completed: 2026-12-14T17:54:26.368111+06:00
tags:
    - storefront
    - store-credit
    - theme-compatibility
class: standard
---

QA task 2, December 14, 2026 UTC+06:00. Plan: qa/storefront-theme-matrix-2026-12-14-1733/plan.md. Subscription and order IDs are N/A. Guest in Chromium. User ID, login and email are N/A.

On Twenty Twenty-Five, open http://localhost:10013/product/demo-%c2%b7-store-credit-25/ (product #6725). Compare its Buy Credits button at 390 px and 1440 px with Purchase now at http://localhost:10013/product/balancing-toner/ (product #31442). Both are available to a guest and use the same site style.

Expected: The store credit purchase control inherits the theme's storefront button appearance and size. Actual: It renders as a tiny browser-default button with a gray border and minimal padding in Twenty Twenty-Five while regular product actions are styled as larger dark buttons. Astra shows a consistently styled blue action for both. The button is present and enabled, so this is a visual and mobile-target issue.

Proof: Compare product-store-credit-mobile.jpg and product-regular-simple-mobile.jpg under qa/storefront-theme-matrix-2026-12-14-1733/results/twentytwentyfive/. The equivalent Astra screenshots are in results/astra/. Store Credit uses its own cart form. The custom Buy Credits button lacks the wp-element-button class visible on WooCommerce's standard block-template product button.

Fix verification on LocalWP. The Buy Credits button uses the same WooCommerce button class as standard purchases. Verified on Twenty Twenty-Five and Astra at both widths. Evidence is in storefront-theme-fixes-2026-12-14-1752/results/ and verify-185.log.
