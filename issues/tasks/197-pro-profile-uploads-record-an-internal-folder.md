---
id: 197
title: Pro profile uploads record an internal folder identifier in Activity Audits
status: closed
priority: medium
created: 2026-12-15T17:35:21.074506+06:00
updated: 2026-12-15T17:40:58.710148+06:00
started: 2026-12-15T17:35:21.089037+06:00
completed: 2026-12-15T17:40:58.710148+06:00
tags:
    - security
    - profile-fields
class: standard
---

Active QA task, scheduled day and plan path are N/A. Ad hoc local test. Affected subscription and order IDs are N/A. Used the in-app browser with customer 1233, test.oneil, arraysubs-render-check-1215@example.test and admin 1, admin, administrator.

On http://localhost:10013/my-account/edit-account/ save a new Test receipt upload in a temporary account. Inspect the generated member note and the admin response at http://localhost:10013/wp-json/arraysubs/v1/audits/activity-logs.

Expected only the configured file field and its filename. WP-CLI showed member note 36641 included a separate internal dir_token change in the content and structured change list. The value is omitted here. A subsequent replacement and removal only tracked the intended file. No customer document was accessed.

Plan to exclude the internal key from profile field settings and audit capture, remove internal values from older audit responses and verify the uploaded filename remains available to the administrator.

Verified the fix at http://localhost:10013/wp-admin/admin.php?page=arraysubs-mainadmin#/audits/activity-audits after another first upload. WP-CLI confirmed a single Test receipt change with the file name and no folder value in new note 36646. Both 36646 and 36641 returned one file change and no private folder value in the REST response. The browser showed the file change on both rows and an ellipsis in place of the old identifier. Verified the temporary profile field, files and customer were removed.
