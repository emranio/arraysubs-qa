# My Account storefront checks

Task 3 in the [storefront theme compatibility plan](plan.md) used LocalWP at http://localhost:10013. Chromium opened each account route at 1440 px and 390 px in isolated guest, customer and existing local demo sessions. Account test actions were opened, inspected and dismissed. The runner allowed read-only plan and retention requests and blocked account mutations through the browser.

## Baseline

- Customer pages covered dashboard, memberships, orders with and without history, an existing bundle order detail, downloads, store credit, My Features, addresses and both address editors, payment methods, and account details.
- Existing local demo subscription details covered simple, variable, subscription box and subscription bundle records with their current prices and included items. Separate test states covered active, paused, skipped, pending cancellation, pending switch, on hold and cancelled.
- Action coverage included skip renewal and pause prompts and their confirmation steps, resume, undo skip, undo scheduled cancellation, undo pending switch, retry renewal payment, shipping address editing, and plan switching options. The synthetic subscription intentionally has no paid order. Its immediate proration preview returned the expected current-cycle verification error. The separate configuration below reaches the deferred preview and confirmation.
- The cancelled subscription is read-only under the site's current policy. The separate fixture-only check below covered reactivation. The empty Payment methods page was checked. Saved-card management and provider-hosted payment actions remain outside this run because the fixtures use direct bank transfer.

## Customer actions enabled

Temporarily enabled customer cancellation and early renewal and changed plan switching to apply at the next renewal. Across Astra, Kadence, Blocksy, OceanWP, GeneratePress, Neve and Twenty Twenty-Five, all 126 page and dialog observations passed at 1440 and 390 px. Each theme covered guest login and password reset, the cancellation reason and Other fields, the retention offer, plan choices, the deferred quote and final switch confirmation, and Renew Early. The final action confirmations were dismissed. The original policy fields were restored.

Twenty Twenty-Five and Neve also passed the Reactivate confirmation at both widths. A temporary local eligibility filter targeted the exact cancelled fixture and customer. The fixture stayed cancelled and the filter was removed.

## Findings

| Finding | Evidence |
| --- | --- |
| Related Subscriptions overflows mobile order details in Twenty Twenty-Five and GeneratePress | [QA issue #187](../issues/tasks/187-related-subscriptions-pushes-order-details-past.md) |
| OceanWP clips download and order actions on mobile across native account pages and subscription details | [QA issue #189](../issues/tasks/189-oceanwp-clips-account-order-and-download-actions.md) |
| Astra widens the billing and shipping address pages when empty country and state fields initialize | [QA issue #195](../issues/tasks/195-astra-hidden-address-fields-widen-the-account-page.md) |

Early reruns captured immediate proration's expected guard response on the unpaid synthetic fixture. The successful deferred quotes and confirmations are captured separately under `actions-enabled`. The initial timeout while the quote request was blocked by the browser test guard was a runner limitation and was corrected.

The fixture customer was local user #1231. Isolated run fixtures were subscriptions #36361, #36364, #36366, #36368, #36370, #36372 and #36375. The existing demo detail records were subscriptions #36192, #36200, #36208 and #36216, with order #36215 used for order detail. Fixture subscriptions, notes, pending jobs and customer were removed. Both scoped WordPress sessions were revoked. [Cleanup verification](account-cleanup.log)

[Original theme account pages](results/twentytwentyfive/account-sheet-pages-390.jpg) · [Original theme account dialogs](results/twentytwentyfive/account-sheet-dialogs-390.jpg) · [Neve account dialogs](results/neve/account-sheet-dialogs-390.jpg)
