---
id: 195
title: Astra hidden address fields widen the account page before country selection
status: closed
priority: low
created: 2026-12-14T17:48:02.639389+06:00
updated: 2026-12-14T18:13:57.982024+06:00
started: 2026-12-14T18:12:25.54058+06:00
completed: 2026-12-14T18:13:57.982023+06:00
tags:
    - storefront
    - my-account
    - theme
class: standard
---

**Visual QA task:** #3 Customer account routes, subscription views and action forms. Scheduled December 14, 2026 (UTC+06:00). Plan: [Storefront theme compatibility](../../storefront-theme-matrix-2026-12-14-1733/plan.md).

**Affected records:** No order or subscription is required. Test customer #1231, login as-theme-qa-1733, customer role. The fixture was created without a saved address. Tests did not submit the profile form.

**Routes:** http://localhost:10013/my-account/edit-address/billing/ and http://localhost:10013/my-account/edit-address/shipping/

**Reproduction**
1. Activate Astra 4.14.4.
2. Sign in as a customer with no saved country or region and load the address editor in Chromium. Leave the country picker untouched.
3. Compare document scroll width to viewport width. Then open or select an option in the country picker and measure again.

**Expected** The browser stays at viewport width before and after country selection. Hidden native Select2 fields leave no scrollable area.

**Actual** At a 1440 px viewport Billing loads at a scroll width of 1827 px and Shipping at 1947 px. Shipping also extends a 390 px viewport to 413 px. The visually hidden native country and state Select2 controls extend to the same right edge. Opening the picker contracts the page to viewport width. Selecting United States keeps it contracted. The visible fields stayed usable and the page had a blank area to the right.

**Evidence:** [Astra address diagnostic](../../storefront-theme-matrix-2026-12-14-1733/results/astra/account-address-probe.log), [desktop shipping on load](../../storefront-theme-matrix-2026-12-14-1733/results/astra/account-address-shipping-diagnostic-settled-1440.jpg), and [shipping after country selection](../../storefront-theme-matrix-2026-12-14-1733/results/astra/account-address-shipping-diagnostic-country-selected-1440.jpg).

**Scope:** Reproduced during baseline and temporary user-action profile. Both native forms fit in Twenty Twenty-Five. Astra's 390 px Billing page measurement also fit. Editing a subscription's renewal shipping address uses a separate ArraySubs modal which fit under Astra.

Fix verification on LocalWP. Billing and Shipping address forms stay within the viewport before and after country selection on Astra and Twenty Twenty-Five at both widths. Evidence is in storefront-theme-fixes-2026-12-14-1752/results/ and verify-195.log.
