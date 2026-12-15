---
id: 19
title: Subscription Box uploads are publicly readable by URL (PDF/CSV allowed)
status: closed
priority: medium
created: 2026-08-26T14:39:51.693780229+02:00
updated: 2026-12-15T17:59:10.968611+06:00
started: 2026-08-30T14:54:05.72464178+02:00
completed: 2026-12-15T17:59:10.968611+06:00
tags:
    - security
    - subscription-box
    - uploads
class: standard
---

**QA task ID / scheduled day:** N/A — ad-hoc product-edit regression cycle, 2026-08-26. Report: `qa/product-edit-regression-qa-report.md`
**Browser/user context:** browser, session `admin` (WP user 1, administrator); session `guest` (logged out).
**Affected subscription ID(s):** 33278
**Affected order ID(s):** 33277
**Affected user(s):** any unauthenticated visitor holding the URL

**Test URL:** https://mirror-help.arrayhash.com/wp-content/uploads/arraysubs-box-uploads/pDwqQLRwgUlKSfz3aVkF.png

## Steps
1. Build box 33263, attach a file to its `Upload` element, complete the order.
2. Fetch the stored file URL with no cookies.

## Expected
Customer-supplied attachments on an order should not be world-readable; the Members Access download rules already have a signed/PHP-served mechanism.

## Actual
```
GET /wp-content/uploads/arraysubs-box-uploads/pDwqQLRwgUlKSfz3aVkF.png   -> 200  (unauthenticated)
GET /wp-content/uploads/arraysubs-box-uploads/                            -> 404  (listing blocked)
```
Directory contents:
```
index.html                       0 bytes
pDwqQLRwgUlKSfz3aVkF.png        75 bytes
```
Protection is a 20-character random basename plus an empty `index.html` — security by obscurity only. There is no `.htaccess`/nginx deny and no signed-URL layer.

## Scope notes
`BoxConfig::UPLOAD_TYPE_GROUPS` allows **images, PDF and CSV**, so a merchant who asks for an ID document, a signed form or a customer list gets the same protection level. Consider serving these through an authenticated PHP endpoint keyed to the order/subscription owner.


---

## Fixed (plugin side) — 2026-08-30 · one server rule still outstanding

`UploadHandler` now serves box uploads through an authorised endpoint instead of publishing the uploads URL:

* `getDownloadUrl()` builds `?arraysubs_box_file=<relative>&sig=<hmac>`; `handleDownloadRequest()` (on `template_redirect`) verifies the signature, then authorises — `manage_woocommerce`/`edit_shop_orders` always, otherwise only the customer of an order or subscription whose frozen contents reference that file — and streams it as `Content-Disposition: attachment` with `X-Content-Type-Options: nosniff`.
* Every render site builds the link from the stored **path**, so snapshots frozen before this change stop handing out the public URL too: `OrderHooks::linkUploadedInputFile()`, the customer portal (which previously showed plain text — that was issue #18 item 2), and the admin subscription detail payload.
* The upload directory gets `.htaccess` (deny) and `web.config` alongside the existing `index.html`; the orphan cleaner skips all three.

**Verified:** order-received, customer portal and admin SPA all link to `?arraysubs_box_file=…&sig=…`. Anonymous GET → **403**; tampered signature → **403**; admin GET → file.

### Outstanding — needs a web-server rule on this host

`GET /wp-content/uploads/arraysubs-box-uploads/<name>` still returns **200**. This site is served by Caddy, which ignores `.htaccess`, so no plugin-side change can block it. The path is no longer published anywhere and the basename is 20 random alphanumerics (~119 bits), so it is not guessable — but to close it completely add a rule to `/home/server-manager/caddy/` for this site:

```
@arraysubs_box_uploads path /wp-content/uploads/arraysubs-box-uploads/*
respond @arraysubs_box_uploads 403
```

then `caddy validate --config /etc/caddy/Caddyfile && systemctl reload caddy`. Not applied — it is a server change outside the plugins.


ReleaseQA2026-10-31 guest browser reconfirmation (status/prioritypreserved):
# Read-only security risk check

## Existing blocked issue #19 remains reproducible on the QA host

- Active QA task: #4, scheduled day 2026-10-31 Asia/Dhaka. Plan: qa/release-2026-10-31-0208/plan.md.
- Affected original fixture: subscription 33278 and order 33277, as recorded in existing issue #19. These links were not re-correlated to current database records in this read-only check.
- Customer: N/A for this request; fresh unauthenticated guest browser. Original customer user ID/login: N/A, not recorded in issue #19.
- Browser context: new isolated rqa0208-securityguest Chromium session, no authentication state loaded, desktop 1280×720. Session closed after verification.
- Exact URL: https://mirror-help.arrayhash.com/wp-content/uploads/arraysubs-box-uploads/pDwqQLRwgUlKSfz3aVkF.png
- Steps: Open the existing known synthetic test-file URL from issue #19 as a logged-out guest; inspect browser title, screenshot and network response. No upload, configuration change or mutation.
- Expected: Raw private box-upload path refuses unauthenticated access (403 or equivalent protected response).
- Actual: Browser renders the known 8×8 PNG. Main document GET returns HTTP 200, title pDwqQLRwgUlKSfz3aVkF.png (8×8).
- Proof: evidence/security-box-raw-network.txt; security-box-raw-known.txt; security-box-raw-known.png (inspected).
- Known scope: Original issue says signed, authorized plugin endpoints are fixed but Caddy ignores plugin .htaccess; a host deny rule remains outstanding. This check verifies raw-path exposure only. Signed-link authorization and arbitrary/private customer uploads were not tested or accessed. No claim that current local plugin code regressed.
- Existing status: preserve blocked; append this run occurrence to issue #19. No new duplicate issue or status change.

## 2026-12-15 local follow-up

Plan for the server-independent fix. Keep existing order and cart identifiers. Protect new files before writing to uploads, convert old files in verified batches and retry failures. Verify anonymous raw access, authorized download bytes, old links, and orphan cleanup. Current QA task, schedule and plan are N/A. This is a targeted local regression, without a remote deployment.

### Fixed in the local plugin on 2026-12-15

Scope. Targeted regression, active QA task, scheduled day and plan path N/A. Tested locally in the in-app browser with a signed-out guest, customer 1234 (arraysubs.file.test1215, arraysubs-private-check-1215@example.test) and administrator 1 (admin). Order 36660 was built locally from the real cart with the WooCommerce line-item hook. Temporary subscription 36661 tested retention independently. No payments or customer email.

1. On a WordPress PHP server that serves static files without Apache rules, open the harmless sample http://127.0.0.1:17835/wp-content/uploads/arraysubs-box-uploads/TestBoxUploadQa1215A.png before conversion. It returned HTTP 200 and displayed the 1600 × 355 PNG.
2. Run the box upload migration. The same address now shows Page not found. The verified, decrypted data matched the sample byte for byte. The local store finished migration with zero raw box files. An interrupted migration, missing key and changed ciphertext were also tested in isolated storage.
3. On http://127.0.0.1:17835/product/arraysubs-private-box-1215/ upload the test WebP. Review details and http://127.0.0.1:17835/checkout-2/ still show the original filename after a reload. The matching raw path returns Page not found. The encrypted copy opens to identical bytes.
4. Open the order at http://localhost:10013/wp-admin/admin.php?page=wc-orders&action=edit&id=36660 and http://localhost:10013/my-account/view-order/36660/ as the administrator and owner respectively. Both signed downloads started in the browser. Guest and invalid-signature requests each returned HTTP 403. A five-day cleanup test kept the order and subscription files and removed the abandoned file.

The core implementation now protects original content in the plugin. The prior Caddy rule is no longer required after migration. Old order references stay intact. All synthetic records, files, cart sessions and temporary servers were removed. The original local store file remains encrypted. No deployment or host changes were made. The historical remote QA site has not received this update or been rechecked.
