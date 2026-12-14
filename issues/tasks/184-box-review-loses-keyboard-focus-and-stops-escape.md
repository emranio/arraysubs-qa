---
id: 184
title: Box review loses keyboard focus and stops Escape from closing the dialog
status: closed
priority: medium
created: 2026-12-14T17:39:42.375849+06:00
updated: 2026-12-14T17:54:11.188082+06:00
started: 2026-12-14T17:52:40.193321+06:00
completed: 2026-12-14T17:54:11.188081+06:00
tags:
    - storefront
    - subscription-box
    - accessibility
class: standard
---

QA task 2, December 14, 2026 UTC+06:00. Plan: qa/storefront-theme-matrix-2026-12-14-1733/plan.md. Subscription IDs, order IDs, customer ID, login and email are N/A. Local guest in Chromium at 1440 × 1040 with ArraySubs and ArraySubs Pro active.

Open http://localhost:10013/product/tier-demo-skincare-box/ (box product 36185) and choose Duo. Add a product, click Next to reach Review details, go Back, then click Next again. Press Escape. Repeat with http://localhost:10013/product/glow-routine-box/ (box product 31421) through its three configured steps.

Expected: Keyboard focus remains inside the active dialog when Review opens. Escape closes the dialog and returns focus to the launcher. Actual on Twenty Twenty-Five: The dialog stays open after Escape. The active element was outside the open dialog after Next hid the focused button. Escape worked after moving focus to Close, and the launcher regained focus. The explicit close action worked at 390 px. Both a tiered box and a standard box reproduce the problem.

Proof: The baseline observations file at qa/storefront-theme-matrix-2026-12-14-1733/results/twentytwentyfive/observations.jsonl records product-tiered-box-modal-desktop-escape and product-standard-box-modal-desktop-escape. The adjacent Review screenshots show the active dialog. This is specific to focus after navigating steps. The click-to-close action remains available.

Fix verification on LocalWP. Both boxes retained focus through Review and Back, closed with Escape and returned focus to the launcher on all seven themes at both widths. Evidence is in storefront-theme-fixes-2026-12-14-1752/results/ and verify-184.log.
