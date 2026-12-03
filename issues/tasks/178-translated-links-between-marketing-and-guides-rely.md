---
id: 178
title: Translated links between marketing and guides rely on JavaScript
status: closed
priority: low
created: 2026-12-03T17:30:19.54485+06:00
updated: 2026-12-03T17:42:14.250687+06:00
started: 2026-12-03T17:37:54.969541+06:00
completed: 2026-12-03T17:42:14.250687+06:00
tags:
    - seo
    - localization
class: standard
---

QA task, scheduled day and plan: N/A (ad hoc public multilingual SEO audit, 2026-12-03).
Subscription and order IDs: N/A. WordPress user/customer ID, login/email and role: N/A.
Context: public site, signed-out visitor.

Open https://subscriptionplugin.pro/ar/features/checkout-builder/ and compare the guide links in the initial HTML with those in the browser after initialization. The guide link initially points to https://subscriptionplugin.pro/docs/checkout-builder/get-started-with-checkout-builder/ and then changes to https://subscriptionplugin.pro/docs/ar/checkout-builder/get-started-with-checkout-builder/. In the reverse direction, the Ukrainian installation guide at https://subscriptionplugin.pro/docs/uk/getting-started/install-arraysubs/ initially links to English Contact, then rewrites it to https://subscriptionplugin.pro/uk/contact/#contact-form.

Expected: links to existing translations should carry the intended locale in the initial HTML. English is the appropriate fallback for a language such as French where the guide has no published translation. The Arabic and Ukrainian guide URLs are separately discoverable from the sitemap and hreflang annotations.

Fix plan: resolve links against the other site’s published translations when rendering HTML. Supply route-level availability to independent builds, preserve the English fallback and fragments, and verify links with JavaScript enabled and disabled. Pre-fix browser test confirmed the Arabic checkout-builder page lacks its Arabic guide destination in the initial HTML.

Verified the local release builds with Chromium, with JavaScript enabled and disabled. Arabic and Ukrainian checkout-builder pages linked directly to their respective translated guide. French linked to the English article. The Arabic and Ukrainian guide navigation preserved the translated marketing contact URL and its #contact-form fragment. Switching the Arabic rule tab exposed a translated guide link even with JavaScript off. Scanned 7,746 cross-site links in built Arabic, Ukrainian and French pages and found zero mismatches. Both sites built, and the guide passed 303 search checks. Deployment is pending.
