---
id: 196
title: Subscription Box answers can be interpreted as HTML in order details
status: closed
priority: high
created: 2026-12-15T17:20:42.364178+06:00
updated: 2026-12-15T17:40:58.66958+06:00
started: 2026-12-15T17:20:42.381669+06:00
completed: 2026-12-15T17:35:21.057866+06:00
tags:
    - security
    - subscription-box
class: standard
---

QA task, scheduled day and plan path are N/A. Ad hoc private vendor report check.
Subscription 36636, order 36635 and local renewal 36643. Test customer 1233, test.oneil, arraysubs-render-check-1215@example.test, role customer. Admin 1, admin, administrator. First formatting check needed no saved records.

Read the vendor report in Edge. Local shop used the in-app browser with WordPress 7.2, WooCommerce 11.1.3 and ArraySubs 2.1.4. As a logged-out shopper at http://127.0.0.1:17835/product/arraysubs-text-check-1215/ enter a gift recipient and a multiline card message with harmless formatting-like text. Review, edit, add to cart and place a local order. Compare the receipt, My Account and the order as administrator at http://localhost:10013/wp-admin/admin.php?page=wc-orders&action=edit&id=36635 and the renewal at http://localhost:10013/wp-admin/admin.php?page=wc-orders&action=edit&id=36643.

Expected the message to stay plain text. The pre-fix WooCommerce formatting sequence turned the harmless marker into a strong element using the older parser. The default WordPress 7.2 parser kept it literal. No executable content was tested.

Fixed by normalizing the answer and escaping the displayed value, including previously stored and edited answers. Confirmed in cart, checkout, receipt, order email, both admin orders and http://localhost:10013/wp-admin/admin.php?page=arraysubs-mainadmin#/subscriptions/detail/36636. The two lines showed the angle brackets, quotes, café, বাংলা and numeric comparison without extra HTML. The rendered message contained only paragraph and break elements. Checked the existing file link separately. Both parser modes passed with and without Pro. The renewal used a local pending order and the box renewal callback. These temporary test records are for local QA only.

Verified all synthetic orders, products, the subscription, the test account and test uploads were removed. The existing administrator cart still held five items.
