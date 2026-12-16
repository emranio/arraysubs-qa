---
id: 199
title: Retention history backfill restarts every minute forever when one subscription has a blocked event
status: closed
priority: high
created: 2026-12-16T18:34:50.13705+06:00
updated: 2026-12-17T00:24:24.320343+06:00
started: 2026-12-16T18:40:08.365057+06:00
completed: 2026-12-16T23:53:06.2814+06:00
tags:
    - retention-analytics
    - action-scheduler
    - performance
    - pro
class: standard
---

One subscription with a blocked retention event stops the history backfill for good. The job fails and is scheduled again about once a minute, and the Retention Analytics report stays incomplete.

- QA task / plan: N/A (found during the owner's gateway check on 2026-12-16; no active QA plan).
- Subscription: #68512 (Cancelled, SQA Daily Trial Plan). Order: N/A.
- Customer: login sqa-p2-ladder, role customer. Staff user: admin.
- URL: https://mirror-help.arrayhash.com/wp-admin/admin.php?page=wc-status&tab=action-scheduler&status=failed (Edge, signed in as admin).
- Steps: open WooCommerce > Status > Scheduled Actions > Failed and search for arraysubs_backfill_retention_logs.
- Expected: the backfill handles or skips the subscription it cannot process, reports it, and finishes.
- Actual: 34,442 failed runs since 2026-11-02 13:21 UTC, still about one a minute on 2026-12-16, always with cursor 59518 and "Retention lifecycle backfill failed for subscription 68512."
- Proof: the first failed action is ID 121121 (2026-11-02), a recent one is ID 197569 (2026-12-16 12:06 UTC). GET arraysubs/v1/retention-analytics/report returns backfill_complete=false, pending_outbox_event_count=0 and blocked_outbox_event_count=8.
- Cause (from the code, the database row was not read): LifecycleEventLogger::backfillSubscription() returns false while LifecycleEventOutbox::hasWorkForSubscription() finds any row, and a row with status "blocked" never clears. runBackfillBatch() then throws, and maybeCreateTable() schedules the same cursor again on the next request.
- Not caused by the 2026-12-16 deployment: it started on 2026-11-02.
- Scope: any Pro store with one blocked event would loop the same way.

[[2026-12-16]] Wed 18:53
**Fixed in code 2026-12-16, not committed or deployed.** The backfill now skips a subscription whose next event is blocked and finishes with the others. Events queued behind a blocked one no longer hold it open either. The report keeps its "blocked by an integrity check" notice. A batch that keeps failing waits 1, 2, 4 minutes and so on, up to 6 hours.

- Verified locally on 1,662 subscriptions with one blocked event: the old code stopped at that subscription, the new code completed. The report page shows the blocked notice and no "still running" notice.
- Test: arraysubspro/workflow-scripts/verify-retention-event-outbox.php (64 checks; the new ones fail on the old code).
- Left to do: deploy, then check on staging that the job completes. The 8 blocked events stay blocked; why they were blocked is not known. The failed rows already in Scheduled Actions are not removed by this fix.

[[2026-12-16]] Wed 23:53
**Passed on staging 2026-12-16, after the deploy.** The job got past subscription #68512 and completed at 17:51:05 UTC. The last failed run is ID 197933 at 17:07 UTC, before the new code ran. No batch is queued any more. The Retention report no longer says the backfill is still running; it shows "8 lifecycle events are blocked by an integrity check".

- Seen there: in the last stage each batch waited for the next page load or cron run to queue it, about one batch every one to two minutes. Changed in code the same day so that each batch queues the next one. Not deployed yet; it does not affect the result.
- Left as it is: about 34,600 old failed rows in Scheduled Actions, and the 8 blocked events, cause unknown.

[[2026-12-17]] Thu 00:24
**Where the 48,932 failed rows on staging come from.** 34,601 are this job: it ran again about every 2 minutes from 2026-11-02 to 2026-12-16, which the server's cron did faithfully. The other 14,330 are five old sweep jobs, 2,866 rows each, from 2026-09-14 to 2026-10-05: arraysubs_sweep_gateway_payment_failure_emails, arraysubs_sweep_payment_method_required, arraysubs_sweep_renewal_payment_success_emails, arraysubs_sweep_stripe_official_webhook_retries and arraysubs_sweep_stripe_payment_method_removals. Their code is in neither plugin nor in its Git history, so each run failed with "no callbacks are registered" until Action Scheduler stopped them. None is queued any more. Action Scheduler deletes completed and canceled rows after a month, but never failed ones.
