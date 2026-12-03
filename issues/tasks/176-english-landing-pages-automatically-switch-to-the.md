---
id: 176
title: English landing pages automatically switch to the browser language
status: closed
priority: medium
created: 2026-12-03T17:30:19.46029+06:00
updated: 2026-12-03T17:42:14.206585+06:00
started: 2026-12-03T17:35:16.55739+06:00
completed: 2026-12-03T17:36:59.024025+06:00
tags:
    - seo
    - localization
class: standard
---

QA task, scheduled day and plan: N/A (ad hoc public multilingual SEO audit, 2026-12-03).
Subscription and order IDs: N/A. WordPress user/customer ID, login/email and role: N/A.
Context: public site, signed-out visitor.

Open https://subscriptionplugin.pro/pricing/ directly in a fresh German-language Chromium session with JavaScript enabled. The page first serves English with HTTP 200, then moves to https://subscriptionplugin.pro/de-de/pricing/ without a click. A direct visit to the explicit German URL from a French browser stays on German.

Expected for multilingual search and direct links: the requested English page stays available and offers the detected language through the switcher or a suggestion. Both sites use the browser language on initial visits without a same-origin referrer in their published site-localization/site.mjs. The sitemaps expose the English and translated URLs separately. Search Console indexing impact was not measured.

Google guidance: https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites#let-the-user-switch-the-page-language

Additional live browser evidence: in isolated Edge contexts, entering https://subscriptionplugin.pro/ with fr-FR loaded English (200) and then /fr-fr/ (200). Entering https://subscriptionplugin.pro/docs/renewals/how-renewals-work/ with uk-UA likewise loaded the English guide (200) and then /docs/uk/renewals/how-renewals-work/ (200). Directly opening the Ukrainian guide in a fresh fr-FR browser stayed on Ukrainian with one document request.

Fix plan: make the requested URL authoritative on marketing and guide entry visits. Keep explicit switcher navigation, consent rules, localized internal links and old language-query redirects. Repeat browser checks with a mismatched browser language and a saved choice.

Verified against updated local Astro sites in Chromium. Fresh fr-FR and de-DE sessions stayed on English at / and /pricing/?utm_source=qa#plans in a single document request, preserving the query and fragment. Fresh uk-UA stayed on the requested English renewal guide in a single request. Direct Ukrainian guide links remained Ukrainian in a French browser. The picker offered the available preferred language first. Deployment is pending.

Confirmed again on release builds in Chromium: English URLs kept their language in one document request. Manual selection, consent and preference revocation also passed in the localization browser suites.
