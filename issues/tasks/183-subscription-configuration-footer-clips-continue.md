---
id: 183
title: Subscription configuration footer clips Continue at phone width
status: closed
priority: low
created: 2026-12-14T16:26:36.232298+06:00
updated: 2026-12-14T16:26:36.232298+06:00
tags:
    - admin
    - subscription-box
    - subscription-bundle
    - mobile
class: standard
---

QA task ID, scheduled day and plan path are N/A. Found on 2026-12-14 in an isolated local WordPress install. Order and subscription IDs are N/A. Chromium at 391 × 852. Administrator #1 builderadmin, builder@example.test.

Open http://localhost:10013/wp-admin/post.php?post=24&action=edit and choose Edit Box Configuration. Check the footer with pricing tiers expanded. Compare the same layout on http://localhost:10013/wp-admin/post.php?post=21&action=edit under Edit Bundle Configuration.

Expected both actions to fit inside the modal. The right end of Continue to Discounts & Freebies was clipped in the box. The shorter bundle label fit.

Fixed the shared behavior in both modal styles. Verified the box buttons wrap and the shorter bundle buttons still fit side by side. Both footers measure 319px for client width and scroll width, with the right edges of the last action and the footer at 355px.
