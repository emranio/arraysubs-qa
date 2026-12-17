---
id: 203
title: Retention report loses the reason of some non-payment cancellations
status: closed
priority: medium
created: 2026-12-17T01:44:02.009671+06:00
updated: 2026-12-17T02:35:18.632163+06:00
started: 2026-12-17T01:57:19.274955+06:00
completed: 2026-12-17T02:35:18.632162+06:00
tags:
    - retention-analytics
    - reports
    - pro
class: standard
---

When a subscription is cancelled for non-payment, the Retention report can lose the reason. The event that carries it is blocked for good, and every later event of that subscription waits behind it.

- QA task / plan: N/A (owner asked on 2026-12-17 why 8 lifecycle events are blocked; no active QA plan).
- Subscription: #68512 (Cancelled, SQA Daily Trial Plan). The other 7 are not identified: no screen or REST route lists blocked events. Order: N/A.
- Customer: login sqa-p2-ladder, role customer. Staff user: admin.
- URL: https://mirror-help.arrayhash.com/wp-admin/admin.php?page=wc-admin&path=%2Fanalytics%2Farraysubs-retention (Edge, signed in as admin).
- Steps: let an unpaid renewal run out of grace so that ArraySubs cancels the subscription, with the clock moving to the next second between the status change and the saving of the cancellation date. Then open the Retention report.
- Expected: an involuntary cancellation with the reason "overdue payment".
- Actual: the cancellation counts as "could not be reliably classified", and the report says "8 lifecycle events are blocked by an integrity check and require administrator attention".
- Proof, staging: #68512 changed status at 2026-10-29 10:16:04 UTC (modified_gmt) and has cancelled_date 10:16:06 and reason overdue_payment. 53 of 108 non-payment cancellations since 2026-08-31 have a gap of 1 to 6 seconds; only a tick after the event is recorded blocks it.
- Proof, local: cancelOverdueSubscription() with the date saved in the same second gives cancelled + cancellation_classified (involuntary, overdue_payment). With the clock ticking over in between, cancellation_classified is blocked with last_error_code missing_terminal_episode. Reactivating that subscription leaves its "reactivated" event pending behind it.
- Cause: RenewalProcessor::cancelOverdueSubscription() (core) changes the status first and saves _cancelled_date, _cancelled_by and _cancellation_reason afterwards. LifecycleEventLogger (Pro) records the cancellation with the time of the status change, then looks it up by the exact second of _cancelled_date. arraysubs_cancel_subscription() and the end-of-period cancellation save the date first and are not affected.
- Fix idea: in materializeCapturedEvent(), when no cancellation has that exact second, use the previous event of the subscription if it is a cancellation. Let the sweep try events blocked with missing_terminal_episode again, a limited number of times, so that the 8 repair themselves.
- Scope: Pro report only. Billing, emails and the subscription itself are right. The staging rows were not read directly, so other causes among the 8 are possible; any left after the fix would show that.

[[2026-12-17]] Thu 01:57
**Fixed in code 2026-12-17, not committed or deployed.** When no cancellation has the exact second of the reason, the report now uses the cancellation the subscription is in. Events blocked for this reason are tried again by the 15-minute sweep, three times at most, so they repair themselves.

- Second cause found: reactivating a cancelled subscription keeps its old _cancelled_date. A later cancellation for non-payment was then recorded under that old date and its reason was always blocked, also without the clock ticking over. The report counted the subscription as active. A live cancellation no longer uses a date older than the subscription's last event.
- Verified locally with real cancellations: same second, clock ticking over, reactivated and cancelled again, customer cancellation, damaged event (stays blocked and is not retried). Three subscriptions broken by the old code repaired themselves in one sweep: the report went from 2 involuntary and 2 unclassified cancellations to 4 involuntary, and the blocked notice was gone.
- Known limit: for an older event of the second kind, the report keeps the earlier cancellation date. The reason and the end of the subscription are right.
- Test: arraysubspro/workflow-scripts/verify-retention-event-outbox.php (79 checks).
- Left to do: deploy, then check on staging that the 8 blocked events are gone after about an hour. Any that remain have another cause.

[[2026-12-17]] Thu 02:35
**Passed on staging 2026-12-17, after the deploy.** The first sweep, 2026-12-16 20:29 UTC, repaired all 8 events on the first try (actions 198107 to 198114). The report shows 0 blocked events, its notice is amber, and unclassified cancellations went from 204 to 196.

- The 8 subscriptions: #68512, #68665, #68881, #97430, #111762, #112094, #113061, #114112. All were cancelled for non-payment, with the date saved 1 to 5 seconds after the status change, so all 8 had the first cause.
- No new failed scheduled actions (48,932 before and after).
- Not seen live: a new non-payment cancellation since the deploy, and the second cause (cancelled, reactivated, cancelled again). Both are tested locally.
