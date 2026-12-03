---
id: 177
title: Regional German and Spanish duplicates each declare separate canonicals
status: closed
priority: low
created: 2026-12-03T17:30:19.507531+06:00
updated: 2026-12-03T17:42:14.221654+06:00
started: 2026-12-03T17:36:59.040372+06:00
completed: 2026-12-03T17:37:54.950882+06:00
tags:
    - seo
    - localization
class: standard
---

QA task, scheduled day and plan: N/A (ad hoc public multilingual SEO audit, 2026-12-03).
Subscription and order IDs: N/A. WordPress user/customer ID, login/email and role: N/A.
Context: public site, signed-out visitor.

Open https://subscriptionplugin.pro/de-at/pricing/ and https://subscriptionplugin.pro/de-de/pricing/, then repeat for https://subscriptionplugin.pro/es-pe/pricing/ and https://subscriptionplugin.pro/es-es/pricing/. Compare the decoded main text, excluding scripts, styles, templates and SVG, and inspect the canonical link in each response.

Observed: both German pricing pages have identical main text, as do both Spanish pages. The same comparison matched on /features/checkout-builder/ in all four locales. Each page declares itself canonical. The public marketing localization manifest maps de-AT to the de-DE catalog and es-PE to the es-ES catalog.

Expected: decide on a preferred URL per language for identical regional content and keep regional hreflang links, or publish distinct region-specific content if all four pages should be indexed independently. This concerns regional duplicates within a language. The audit did not measure the canonical Google selected.

Google guidance: https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites#handling-duplicate-pages-with-multilingualmulti-regional-sites

Fix plan: map marketing fallback locales to their source-language canonical URL. Keep each regional page accessible and retain reciprocal HTML hreflang. Use canonical destinations as sitemap entries and verify prerendered feature pages and server-rendered pricing.

Verified in Chromium with JavaScript disabled on the updated local sites. Pricing, homepage and Checkout Builder URLs returned 200 for de-AT/de-DE, es-PE/es-ES and fr-FR. Each alias declared its base-language canonical and Open Graph URL, and the head still contained all four regional alternate links to the corresponding route. Production deployment is pending.

Final build audit checked every canonical, matching Open Graph URL and full HTML hreflang set across 1,716 marketing URLs (99 served dynamically) and 924 guide URLs. Every reciprocal sitemap reference resolves to its corresponding canonical entry. Main sitemap: 1,612 entries. Guide sitemap: 924.
