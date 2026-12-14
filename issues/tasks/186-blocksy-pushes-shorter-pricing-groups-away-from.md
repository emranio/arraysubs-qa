---
id: 186
title: Blocksy pushes shorter pricing groups away from related product details
status: closed
priority: low
created: 2026-12-14T17:42:00.213428+06:00
updated: 2026-12-14T18:00:35.402237+06:00
started: 2026-12-14T17:54:36.8779+06:00
completed: 2026-12-14T18:00:35.402236+06:00
tags:
    - storefront
    - tiered-pricing
    - theme-compatibility
class: standard
---

QA task 2, December 14, 2026 UTC+06:00. Plan: qa/storefront-theme-matrix-2026-12-14-1733/plan.md. Subscription and order IDs are N/A. Guest in Chromium at 1440 × 1040. User ID, login and email are N/A.

Use Blocksy 2.1.65 with its default WooCommerce product grid. Open http://localhost:10013/product/tier-demo-barista-classes/ (product 36177) and scroll to Related products. Compare the Dog Treat Bundle #36188 and Skincare Box #36185 cards with Studio Membership #36179, which has two groups of tiers for its two variations.

Expected: Each pricing group sits close to its product information. Actual: The taller two-variation product pushes the start of the neighboring bundle and box pricing groups roughly 370 px below their associated category and prices. All options still belong to their own cards, but the gap separates the purchasing options from their product context. Astra shows a much smaller gap in this comparison. Blocksy bottom-aligns product actions with margin-top:auto on the equal-height card layout. That works for a single action but produces the gap with tier groups of different heights.

Proof: qa/storefront-theme-matrix-2026-12-14-1733/results/blocksy/product-tiered-simple-desktop.jpg shows related images and titles on the same row and the large space above the first two sets of tiers. The matching Astra screenshot is under results/astra/. It is a visual compatibility issue on related or archive cards with uneven tier counts. The individual product selector itself renders correctly.

Fix verification on LocalWP. Archive and related tier cards now show one purchase button that opens the tier picker. Box tiers are selected on Review. Verified on the seven-theme matrix, honoring each layout that suppresses purchase buttons. Evidence is in storefront-theme-fixes-2026-12-14-1752/results/ and verify-186.log.
