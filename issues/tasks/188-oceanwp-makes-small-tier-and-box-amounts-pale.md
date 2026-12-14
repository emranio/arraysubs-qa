---
id: 188
title: OceanWP makes small tier and box amounts pale green on white
status: closed
priority: low
created: 2026-12-14T17:42:52.793238+06:00
updated: 2026-12-14T18:03:10.048204+06:00
started: 2026-12-14T18:02:17.467766+06:00
completed: 2026-12-14T18:03:10.048204+06:00
tags:
    - storefront
    - theme-compatibility
    - accessibility
class: standard
---

QA task 2, December 14, 2026 UTC+06:00. Plan: qa/storefront-theme-matrix-2026-12-14-1733/plan.md. Subscription and order IDs are N/A. Guest in Chromium at 390 × 844 and 1440 × 1040. User ID, login and email are N/A.

Use OceanWP 4.2.9 with its default colors. Open http://localhost:10013/product/tier-demo-dog-treat-bundle/ (product 36188). Compare the prices on the billing tier choices and in What's included with the adjacent dark text. Open http://localhost:10013/product/glow-routine-box/ (product 31421), launch the box builder, and inspect the small prices beneath item cards.

Expected: The prices remain easy to read alongside the product and tier labels. Actual: OceanWP applies pale green #57bf6d to the .amount spans inside the ArraySubs UI. That color has roughly 2.31:1 contrast against white and is particularly difficult to read at the small tier and modal label sizes. This is theme color inheritance. The same theme uses this green on standard WooCommerce prices, while the ArraySubs product and modal layouts use smaller labels in several places. Astra and Twenty Twenty-Five show darker price text in the same ArraySubs controls.

Proof: qa/storefront-theme-matrix-2026-12-14-1733/results/oceanwp/product-tiered-bundle-contents-desktop.jpg and product-standard-box-modal-mobile-step-2.jpg show the affected text. OceanWP's assets/css/woo/woocommerce.css defines .amount { color: #57bf6d; } at line 2246.

Fix verification on LocalWP. Tier, bundle and box amounts use their component text color and meet 4.5:1 contrast on OceanWP and Twenty Twenty-Five at both widths. Evidence is in storefront-theme-fixes-2026-12-14-1752/results/ and verify-188.log.
