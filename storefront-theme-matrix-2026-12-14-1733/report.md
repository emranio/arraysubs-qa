# Summary

This is a storefront visual QA run on [the local WordPress site](http://localhost:10013) with ArraySubs 2.1.4, ArraySubs Pro 1.3.3 and WooCommerce 11.1.2. The run compares six new themes and the original Twenty Twenty-Five.

**Findings require follow-up.** The classic checkout price column aligns on the tested themes. The sweep found issues with narrow classic carts, box keyboard navigation, product styling and some mobile account tables. See the issue list below.

[Filter and open the screenshots](screenshots.html) · [Theme and screen coverage](coverage.md) · [Run plan](plan.md) · [Product coverage](products-coverage.md)

## Themes

| Theme | Version tested |
|---|---|
| [Astra](https://wordpress.org/themes/astra/) | 4.14.4 |
| [Kadence](https://wordpress.org/themes/kadence/) | 1.6.0.2 |
| [Blocksy](https://wordpress.org/themes/blocksy/) | 2.1.65 |
| [OceanWP](https://wordpress.org/themes/oceanwp/) | 4.2.9 |
| [GeneratePress](https://wordpress.org/themes/generatepress/) | 3.6.1 |
| [Neve](https://wordpress.org/themes/neve/) | 4.2.21 |
| Twenty Twenty-Five | 1.5, original site theme |

## What was checked

- **Cart and checkout.** Empty and mixed guest carts, quantity updates, removal, classic and block templates, regular products, a tiered subscription and a subscription bundle. Checkout totals and product price alignment checked at 1440, 390 and 320 px. Narrow block layouts were checked after the product lines loaded.
- **Floating carts.** WooCommerce Mini-Cart block at desktop and mobile widths on all six themes and in the original header. Native drawers also exercised where supplied and configured. See coverage for each mode.
- **Shop and products.** All seven registered WooCommerce product types were covered in 14 product configurations, including ordinary, trial, finite, lifetime and tiered subscriptions. The box builder was opened, populated and taken to Review with both standard and tiered products. Standard and tiered bundles show their contents inline.
- **My Account.** Native account pages and ArraySubs membership lists and details, related orders, address and shipping forms, and eligible subscription action dialogs. Reversible test profiles permit inspection of otherwise hidden action paths. See account notes for action and gateway limits.

## Confirmed findings

| Finding | Evidence |
|---|---|
| After returning to Review, the subscription box loses keyboard focus and Escape may stop closing it. | [Issue 184](../issues/tasks/184-box-review-loses-keyboard-focus-and-stops-escape.md) |
| The Store Credit purchase button loses theme styling on Twenty Twenty-Five. | [Issue 185](../issues/tasks/185-store-credit-purchase-button-loses-styling-in-the.md) |
| Blocksy can push some tier buttons well below their related-product cards. | [Issue 186](../issues/tasks/186-blocksy-pushes-shorter-pricing-groups-away-from.md) |
| Related subscriptions on an order detail page can overflow on Twenty Twenty-Five and GeneratePress. | [Issue 187](../issues/tasks/187-related-subscriptions-pushes-order-details-past.md) |
| OceanWP uses low-contrast green for small price text. | [Issue 188](../issues/tasks/188-oceanwp-makes-small-tier-and-box-amounts-pale.md) |
| On OceanWP, some mobile account tables push order and download actions offscreen. | [Issue 189](../issues/tasks/189-oceanwp-clips-account-order-and-download-actions.md) |
| Kadence’s narrow native side cart puts the regular product quantity below its title. | [Issue 190](../issues/tasks/190-kadence-native-side-cart-leaves-regular-product.md) |
| Astra, OceanWP and Neve still show thumbnails on the configured classic Cart page at 390 and 320 px. | [Issue 191](../issues/tasks/191-astra-oceanwp-and-neve-keep-thumbnails-in-the.md) |
| Neve shows the original monthly period next to the six-month tier’s unit price. | [Issue 192](../issues/tasks/192-neve-shows-the-base-billing-period-beside-the-tier.md) |
| Blocksy omits the title quantity on a sold-individually item in its narrow classic cart. | [Issue 193](../issues/tasks/193-blocksy-classic-cart-omits-the-title-quantity-on.md) |
| The floating language switcher can cover tier prices and storefront controls. | [Issue 194](../issues/tasks/194-floating-language-switcher-covers-pricing-details.md) |
| Astra’s hidden address-select inputs can widen the account page until the customer selects a country. | [Issue 195](../issues/tasks/195-astra-hidden-address-fields-widen-the-account-page.md) |

## Coverage details

- The six new themes produced 168 product page cases and 72 separate box dialog states. Escape also failed in both box configurations on each new theme.
- All 21 classic checkout checks for the seven comparison themes kept the price column within 2 px. Astra had the 2 px difference. The other six aligned exactly.
- At 390 px, the WooCommerce cart block and Mini-Cart drawer covered regular and subscription products and reflected current quantities across the matrix. Wide drawer layouts kept their thumbnails.
- Kadence’s native side cart was enabled for testing at desktop and mobile. Astra’s optional flyout was confirmed on desktop. Astra’s native mobile trigger was unavailable in the tested header setup, so its mobile proof uses the WooCommerce Mini-Cart block.
- The tiered Skincare Box and Dog Treat Bundle were submitted through their product controls on Twenty Twenty-Five. The guest cart preserved the Duo and Treat Club selections through navigation to checkout. Both items were removed at the end of the check.
- The configured demo external product points to the local Shop page. The product sweep did not follow a third-party purchase. Two bundle product configurations used the inline bundle display.
- The installed language picker sometimes overlaps storefront controls and amounts on mobile. See the product coverage notes for an example.

## Account settings and limits

The customer action profile enabled cancellation and early renewal and deferred plan switches to the next renewal. All 126 page and dialog observations in this profile passed across the seven themes. This included the cancellation reason and retention flow, early renewal and the deferred plan-switch quote and confirmation. The fixture-only Reactivate dialog passed at desktop and mobile widths in Twenty Twenty-Five and Neve. The confirmations were dismissed. Saved-card management and provider-hosted payment screens remain unverified because the fixtures use direct bank transfer. See [My Account coverage](account-notes.md).

## Restoration

Twenty Twenty-Five 1.5 is active again. The original theme, widget, cart page and account policy settings were verified. Both temporary test pages, all account QA records, the fixture-only filter and scoped login sessions were removed. The six downloaded themes are installed and inactive. The QA run took about 17 minutes.
