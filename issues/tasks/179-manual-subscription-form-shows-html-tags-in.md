---
id: 179
title: Manual subscription form shows HTML tags in variation names
status: closed
priority: low
created: 2026-12-13T15:14:27.751297+06:00
updated: 2026-12-13T15:34:50.843768+06:00
started: 2026-12-13T15:29:22.828884+06:00
completed: 2026-12-13T15:34:50.843767+06:00
tags:
    - admin
    - variations
    - bug
class: standard
---

QA task, scheduled day and plan are N/A. Found during local Billing UI checks on 2026-12-13.
Subscription and order IDs are N/A. No subscription was submitted.
WordPress user #1, login admin, administrator. Customer is N/A.

In Chromium, open http://localhost:10013/wp-admin/admin.php?page=arraysubs-mainadmin#/subscriptions/form as the local WordPress administrator. Select Demo · Coffee Club Membership (variable) as the subscription product. Open Product Variation and select Annual.

Expected the dropdown and selection to read “Demo · Coffee Club Membership - Annual”. Both show the literal text `Demo · Coffee Club Membership<span> - </span>Annual`. See [the screenshot](../evidence/manual-subscription-variation-label.png).

Monthly and Lifetime also show the tags. The product name itself renders correctly. Selecting Annual fills Recurring Amount with 120 and Billing with 1 Year. The issue affects variation names with the core plugin alone and with Pro enabled.

Reproduced in the local WordPress admin. Monthly, Annual and Lifetime show literal span tags in the dropdown and the selected Annual value shows the same tags. The form passes the WooCommerce variation title directly to the text select. Fix plan is to convert only the option label to plain text and verify the dropdown, search, selection, price, billing and submitted IDs in a browser.

Fixed in the core manual form. The option label uses plain text and keeps the original WooCommerce variation data. The product and variation controls stack on narrow screens.

Verified in local Chromium with core alone and with Pro enabled. Searching for “Membership - Annual” now returns only Annual. Monthly, Annual and Lifetime showed 12 per month, 120 per year and 299 lifetime respectively. Switching to a simple product hid the variation selector. The product list response and all metadata in the intercepted create request matched their pre-fix values, including product 25877, variation 25881, amount 120 and interval 1 year. The browser blocked the create request before it reached WordPress. No records were created.

The dropdown and selected label fit on desktop and on widths from 320 to 480 pixels. See the [selected variation](../evidence/manual-subscription-variation-fixed.png) and the [320 px dropdown](../evidence/manual-subscription-variation-mobile.png).
