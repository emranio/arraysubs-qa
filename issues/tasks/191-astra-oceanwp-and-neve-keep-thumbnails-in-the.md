---
id: 191
title: Astra OceanWP and Neve keep thumbnails in the narrow classic cart
status: closed
priority: medium
created: 2026-12-14T17:47:24.217427+06:00
updated: 2026-12-14T18:08:50.462834+06:00
started: 2026-12-14T18:06:24.051814+06:00
completed: 2026-12-14T18:08:50.462833+06:00
class: standard
---

QA task 4 (2026-12-14). Plan: qa/storefront-theme-matrix-2026-12-14-1733/plan.md.
Subscription / order IDs: N/A. Browser session was a logged-out local guest with no WordPress customer ID.
Themes: Astra 4.14.4, OceanWP 4.2.9 and Neve 4.2.21. Chromium at 390px and 320px.
Route: http://localhost:10013/storefront-theme-qa-1733/ (temporary page containing the WooCommerce cart shortcode; used as the configured WooCommerce Cart page during reproduction).

1. Activate one of the three themes. Configure WooCommerce Cart to use the page with the cart shortcode.
2. Add Barista Classes (36177), Dog Treat Bundle (36188) and Balancing Toner (31442) to a guest cart.
3. Open the configured classic cart at 390px or 320px.

Expected: For classic cart forms below 600px, the responsive ArraySubs cart hides the thumbnail cells and shows quantities next to the product names.
Actual: The quantity is visible next to the label, but the thumbnails stay visible in three standalone cells. At 390px the cart forms measured 350px (Astra), 351px (OceanWP) and 360px (Neve). The computed thumbnail display was block, inline-block and block respectively, with the ArraySubs cart layout stylesheet loaded.
Proof: qa/storefront-theme-matrix-2026-12-14-1733/results/{astra,oceanwp,neve}/commerce-{theme}-configured-classic-cart-mobile.jpg and corresponding observations.jsonl entries. The script records the same result at 320px.
Scope: Thumbnail hiding works with the block cart at 390px in these themes, and with the classic layout in Kadence, Blocksy, GeneratePress and Twenty Twenty-Five.

Fix verification on LocalWP. Astra, OceanWP and Neve retain thumbnails at desktop width and hide all thumbnails at 390px and 320px on the configured classic Cart page. Evidence is in storefront-theme-fixes-2026-12-14-1752/results/ and verify-191.log.
