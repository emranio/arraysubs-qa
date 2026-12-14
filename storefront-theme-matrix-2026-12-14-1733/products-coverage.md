# Product and box storefront coverage

The browser opened all seven WooCommerce product types registered on the site. Each theme ran the same 14 configurations at 1440 × 1040 and 390 × 844. The tests used isolated guest carts and the existing demo catalog at http://localhost:10013.

| Type | Fixture | Browser check |
|---|---|---|
| Simple | Balancing Toner #31442 | One-time price, quantity and purchase control |
| Simple subscription | Barista Classes #36177 | Standard, Two months, Quarterly and Six months choices with pricing and gift labels. Selected Two months |
| Simple subscription | Herbal Tea Club #32818 | Free trial, signup fee and shipping disclosure |
| Simple subscription | Lifetime Resource Library #6718 | One-time lifetime terms, included features and purchase control |
| Simple subscription | Three-payment Coaching Program #6719 | Fixed-length schedule and subscription control |
| Variable subscription | Studio Membership #36179 | Selected Solo #36181 on desktop and Team #36183 on mobile. Selected an eligible tier in each |
| Variable subscription | Weekly Meal Plan #31430 | Selected two and four servings and verified eligible variations |
| Grouped | Coffee Gift Set #6709 | Displayed nested quantities and purchase control |
| External | Partner Coffee Equipment #6704 | Verified the action points to the local demo Shop page configured on the product |
| Store credit | Store Credit $25 #6725 | Fixed credit value and Buy Credits action |
| Subscription box | Skincare Box #36185 | Opened Standard and Duo launchers. Added skincare items, checked savings and the total, selected a billing tier on Review, navigated Back and Next, closed and checked focus return |
| Subscription box | Glow Routine Box #31421 | Tested product selections, optional extras, a select, checkboxes and free-text fields. Reviewed $110.50 per month with savings and a gift. Navigated Back and Next, closed and checked focus return |
| Subscription bundle | Dog Treat Bundle #36188 | Inspected inline contents and selected Treat Club |
| Subscription bundle | Morning Ritual Bundle #32209 | Inspected inline contents with mixed products and a sale price |

WooCommerce renders the bundle purchase UI inline. There is no customer-facing bundle configuration modal in these two product configurations. The existing ordinary variable T-shirt product had an empty Size attribute on the local store, so working variation interactions used subscription-backed variable products. The External product uses a local placeholder destination. The browser verified the form target at both widths.

The six-theme sweep exercised product dialogs through Review and close. A separate Twenty Twenty-Five guest check submitted the tiered box and bundle from their normal product controls. Each reached the block checkout and retained its selected tier on the cart page. The cart showed the box contents, the Duo gift and the 84.00$ total with a 10% box discount, plus the bundle contents, the Treat Club gift and the 40.00$ total. Cleanup removed both rows and verified the guest cart was empty. [Box cart row](results/twentytwentyfive/product-handoff-36185.jpg) · [Bundle cart row](results/twentytwentyfive/product-handoff-36188.jpg) · [Browser log](results/product-handoff.log)

## Findings

- [#184 Box review loses keyboard focus and stops Escape from closing the dialog](../issues/tasks/184-box-review-loses-keyboard-focus-and-stops-escape.md)
- [#185 Store credit purchase button loses styling in the Twenty Twenty-Five product template](../issues/tasks/185-store-credit-purchase-button-loses-styling-in-the.md)
- [#186 Blocksy pushes shorter pricing groups away from related product details](../issues/tasks/186-blocksy-pushes-shorter-pricing-groups-away-from.md)
- [#188 OceanWP makes small tier and box amounts pale green on white](../issues/tasks/188-oceanwp-makes-small-tier-and-box-amounts-pale.md)
- [#194 Floating language switcher covers pricing details on mobile](../issues/tasks/194-floating-language-switcher-covers-pricing-details.md). Browser hit testing verified the TranslatePress switcher swept over a tier price. The issue is visible on existing and newly installed themes. Vertical scrolling moves the underlying content while the picker remains fixed.
- The default desktop menus for Astra, GeneratePress and Neve enumerate many of the local test site's pages because a custom navigation menu is absent. The full-page screenshots retain the as-installed headers.
- Kadence and Neve omit purchase controls on related-product cards in their default layouts. Individual product pages remained available, including the tier selections.

The Twenty Twenty-Five observations include early harness records superseded by later checks. The first box pass assumed a selection was required on the Skincare demo's optional first step. It also treated the external demo's configured local URL as a failure. The updated box checks and the corrected external check on all themes resolved those assumptions. The Escape failure is independently reproduced and tracked as #184.

## New themes

Each new theme recorded 40 successful product and box render or interaction checks. The two known Escape defects on each theme are counted separately. This is a browser result for the listed fixtures and widths. The reviewed screenshots include the visual findings above.

| Theme | Page and box checks | Box Escape failures | Mobile dialog and bundle screenshots |
|---|---:|---:|---|
| Astra | 40 | 2 | [Evidence](results/astra/product-contact/product-dialogs.jpg) |
| Kadence | 40 | 2 | [Evidence](results/kadence/product-contact/product-dialogs.jpg) |
| Blocksy | 40 | 2 | [Evidence](results/blocksy/product-contact/product-dialogs.jpg) |
| OceanWP | 40 | 2 | [Evidence](results/oceanwp/product-contact/product-dialogs.jpg) |
| GeneratePress | 40 | 2 | [Evidence](results/generatepress/product-contact/product-dialogs.jpg) |
| Neve | 40 | 2 | [Evidence](results/neve/product-contact/product-dialogs.jpg) |
