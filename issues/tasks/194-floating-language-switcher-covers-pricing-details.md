---
id: 194
title: Floating language switcher covers pricing details on mobile
status: closed
priority: low
created: 2026-12-14T17:47:40.958921+06:00
updated: 2026-12-14T18:12:17.699387+06:00
started: 2026-12-14T18:10:51.159366+06:00
completed: 2026-12-14T18:12:17.699386+06:00
tags:
    - storefront
    - mobile
    - translation
class: standard
---

QA task 2, December 14, 2026 UTC+06:00. Plan: qa/storefront-theme-matrix-2026-12-14-1733/plan.md. Subscription and order IDs are N/A. Guest in Chromium at 390 × 844. User ID, login and email are N/A.

With the site's TranslatePress floating language switcher enabled and Twenty Twenty-Five active, open http://localhost:10013/product/tier-demo-barista-classes/ (product 36177). Scroll until the last tier is near the bottom right. Observe the price and first-order gift line. Similar overlaps are visible on Astra and Neve at 390 px.

Expected: The language control remains accessible without obscuring a price or product controls at normal scroll positions. Actual: The fixed English switcher overlaps the last pricing tier. Browser hit testing at the center of the struck-through 120.00$ price gave the TranslatePress switcher's inner element at the tested scroll position. The saved comparison screenshot shows the obstruction over the adjacent gift line. Scrolling further exposes the content. This is a local TranslatePress placement conflict, present across themes, outside the billing calculation.

Proof: qa/storefront-theme-matrix-2026-12-14-1733/results/product-handoff.log records covered=true and the TranslatePress dropdown class. Screenshot of the tier list is results/twentytwentyfive/product-floating-language-control.jpg under the same QA run. See results/astra/product-tiered-simple-mobile.jpg and results/neve/product-tiered-simple-mobile.jpg for similar obstruction on freshly activated themes.

Fix verification on LocalWP. The local TranslatePress storefront switcher sits in the footer. English and Spanish choices open via hover and keyboard on Twenty Twenty-Five, Astra and Neve at both widths. Evidence is in storefront-theme-fixes-2026-12-14-1752/results/ and verify-194.log.
