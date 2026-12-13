---
id: 180
title: Variation titles show HTML in member and retention views
status: closed
priority: low
created: 2026-12-13T15:38:43.133041+06:00
updated: 2026-12-13T15:52:41.35507+06:00
started: 2026-12-13T15:38:50.671278+06:00
completed: 2026-12-13T15:52:41.35507+06:00
tags:
    - admin
    - variations
    - bug
class: standard
---

QA task, scheduled day and plan are N/A. Follow-up to #179 during local verification on 2026-12-13. WordPress #1 admin, administrator. Subscriptions #30420 and #32982. Customers #1193 savannahlangley and #703 willowjames, both customer accounts. Order IDs are N/A.

In Chromium at http://localhost:10013/wp-admin/admin.php?page=arraysubs-mainadmin#/manage-members/1193 inspect the subscriptions table. With Pro enabled also see http://localhost:10013/wp-admin/admin.php?page=arraysubs-mainadmin#/manage-members/703 and http://localhost:10013/wp-admin/admin.php?page=wc-admin&path=/analytics/arraysubs-retention then choose products, search for Coffee Club and select Annual.

Expected readable titles with a dash. Actual titles show literal <span> - </span> in the member table, retention options and selected product. See [member](../evidence/variation-member-before.png) and [filter](../evidence/variation-retention-before.png). Subscription detail and edit already display parent and attributes separately for the sample products.

Plan is to format the product text at display time only in the affected Free and Pro views. Check real product titles, labels, search, selected options and unchanged API data in the browser.

Also reproduced in Activities on the local site with Pro active. Go to http://localhost:10013/wp-admin/admin.php?page=arraysubs-mainadmin#/audits/activity-audits and search for Field Notes Subscription. The activity table and Changes dialog show escaped tags in historical entry #25625 for variation #25615. Compare the [original dialog](../evidence/variation-audit-before.png) with the [corrected dialog](../evidence/variation-audit-after.png). No subscription, order or customer is attached to that global entry.

Verified in Chromium with Free and with Pro enabled. The [member table](../evidence/variation-member-after.png) shows Membership Tier - Professional for #30420 and Grain-Free Dog Food - Medium bag (6 kg) for #32982. The [retention options](../evidence/variation-retention-after.png) and [mobile selection](../evidence/variation-retention-phone.png) show Coffee Club Membership - Annual and use product ID 25881. Member subscription and retention search response data matched the original responses. Manual creation still submits the same metadata, checked by intercepting the request without creating a subscription.

Checked the churn table, subscription detail and edit pages, guest product page, cart and checkout. Verified email and account templates and the product reference, validation, course and purchase-limit messages using local WordPress rendering. Confirmed that saved product and audit titles are unchanged. The local variations with marked-up titles had no positive shipping override. Isolated tests covered the classic and refreshed block shipping labels, notices and unchanged fee amount.
