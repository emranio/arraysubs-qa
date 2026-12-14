# Storefront theme fixes

Local verification at http://localhost:10013. Fix tickets #184–#195 in order, comparing the affected desktop and mobile browser views with the [original storefront QA](../storefront-theme-matrix-2026-12-14-1733/report.md). Keep fixes in ArraySubs and ArraySubs Pro, except the documented TranslatePress placement setting. Restore the site's baseline theme/cart settings after testing.

| Issue | Desktop and mobile verification | Evidence |
|---|---|---|
| #184 | Both boxes retained focus through Review and Back, closed with Escape and returned focus to the launcher on all seven themes at both widths. | [Browser output](verify-184.log) |
| #185 | The Buy Credits button uses the same WooCommerce button class as standard purchases. Verified on Twenty Twenty-Five and Astra at both widths. | [Browser output](verify-185.log) |
| #186 | Archive and related tier cards now show one purchase button that opens the tier picker. Box tiers are selected on Review. Verified on the seven-theme matrix, honoring each layout that suppresses purchase buttons. | [Browser output](verify-186.log) |
| #187 | Related Subscriptions fits the order detail viewport and the Total column stays visible on Twenty Twenty-Five and GeneratePress at both widths. | [Browser output](verify-187.log) |
| #188 | Tier, bundle and box amounts use their component text color and meet 4.5:1 contrast on OceanWP and Twenty Twenty-Five at both widths. | [Browser output](verify-188.log) |
| #189 | Orders, Downloads and subscription Related Orders show reachable actions without page overflow on OceanWP and Astra at both widths. | [Browser output](verify-189.log) |
| #190 | Native Kadence side carts place quantities next to linked and unlinked product names on desktop and mobile. | [Browser output](verify-190.log) |
| #191 | Astra, OceanWP and Neve retain thumbnails at desktop width and hide all thumbnails at 390px and 320px on the configured classic Cart page. | [Browser output](verify-191.log) |
| #192 | The classic cart price shows the purchased tier unit amount. The six-month renewal stays under the name on Neve and Astra at both widths. | [Browser output](verify-192.log) |
| #193 | Blocksy and Astra show sold-individually quantity 1 in the narrow classic cart. Desktop, 390px, 320px and live quantity edits passed. | [Browser output](verify-193.log) |
| #194 | The local TranslatePress storefront switcher sits in the footer. English and Spanish choices open via hover and keyboard on Twenty Twenty-Five, Astra and Neve at both widths. | [Browser output](verify-194.log) |
| #195 | Billing and Shipping address forms stay within the viewport before and after country selection on Astra and Twenty Twenty-Five at both widths. | [Browser output](verify-195.log) |

## Final verification

All 12 issues are closed. [Final storefront smoke checks](final-verification.log) reran the tier picker, the box Review flow and Escape behavior, cart handoff for selected tiers, and the direct link to Box Review. The same product rendered twice received independent dialogs. The production asset builds completed in both plugins.

[Shop card](results/twentytwentyfive/186-shop-card-mobile.jpg) · [Tier picker](results/twentytwentyfive/186-archive-picker-390.jpg) · [Box Review](results/twentytwentyfive/186-box-review-390.jpg) · [OceanWP downloads](results/oceanwp/189-downloads-390.jpg) · [Kadence side cart](results/kadence/190-native-drawer-390.jpg)

Default Neve layouts omit the native purchase action and route shoppers through the product page. The builder follows the theme layout. The language-switcher placement is saved in the local TranslatePress custom CSS for WooCommerce pages.

Twenty Twenty-Five and the original Cart page, theme settings and widget settings were restored. The temporary cart page and customer were removed, and both browser login sessions were revoked. [Restoration log](restoration.log)
