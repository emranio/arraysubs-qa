QA task 4 (2026-12-14). Plan: qa/storefront-theme-matrix-2026-12-14-1733/plan.md.
Subscription / order IDs: N/A. Chromium logged-out guest, no WordPress customer ID. Blocksy 2.1.65, 390px and 320px.
Route: http://localhost:10013/storefront-theme-qa-1733/ (configured WooCommerce Cart during proof).

1. Add Dog Treat Bundle (36188, sold individually) and a regular product with quantity above 1.
2. View the configured classic Cart below 600px.

Expected: With thumbnails hidden, the quantity appears beside every product title.
Actual: The regular product shows its quantity beside the title. The bundle shows only its name in the title and "1 × 20.00$" farther down. Blocksy's sold-individually input has the cart quantity name and no qty class. The ArraySubs title count does not find it.
Proof: qa/storefront-theme-matrix-2026-12-14-1733/results/blocksy/commerce-blocksy-configured-classic-cart-mobile.jpg. The logged counts for Barista Classes, Dog Treat Bundle and Balancing Toner were ["2",null,"3"] at both mobile widths.
Scope: The bundle count appears beside the title in the Blocksy WooCommerce cart block and in the Astra, OceanWP and Neve classic cart templates.
