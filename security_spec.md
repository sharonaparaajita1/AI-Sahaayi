# Security Specification & Hardened Rules Audit (AI Sahaayi 2.0)

## Data Invariants
1. User profiles (`/users/{userId}`) contain PII (`email`) and are readable only by the owning authenticated user (`userId == request.auth.uid`) or a verified Admin. Non-admin users can only create their profile with `role == 'user'` and can never escalate their own role.
2. User subcollections (`saved_items`, `planner_tasks`, `planner_goals`, `focus_sessions`, `mood_entries`) require `request.auth != null && request.auth.uid == userId && request.auth.token.email_verified == true` and enforce `uid == request.auth.uid` plus immutable `createdAt`. Mood entries are strictly owner-only (not even admins may read them).
3. Verified resources (`/resources/{resourceId}`) and announcements (`/announcements/{announcementId}`) are publicly readable for open support access, and writable exclusively by verified Admins.
4. Issue reports (`/reports/{reportId}`) can be created by verified signed-in users (`reporterUid == request.auth.uid`, `status == 'open'`), read by the reporter or an Admin, and updated/resolved only by an Admin.
5. Admin audit logs (`/admin_audit_logs/{logId}`) are readable and append-only (`create`) by verified Admins, with updates and deletes strictly denied.
6. All string fields enforce `.size()` bounds, all document IDs enforce `isValidId()`, and all timestamps match `request.time`.

## Dirty Dozen Adversarial Test Payloads
1. Unauthenticated read on `/users/u1` -> `PERMISSION_DENIED`
2. Cross-user read on `/users/u2/saved_items/item1` by `u1` -> `PERMISSION_DENIED`
3. Self-role escalation `{ role: 'admin' }` on `/users/u1` create -> `PERMISSION_DENIED`
4. Shadow field `{ isVerified: true }` on `/users/u1/planner_tasks/t1` -> `PERMISSION_DENIED`
5. Spoofed `uid` `{ uid: 'victim' }` inside `/users/u1/saved_items/s1` -> `PERMISSION_DENIED`
6. Unverified email account (`email_verified: false`) writing to `/users/u1/saved_items/s1` -> `PERMISSION_DENIED`
7. Oversized `title` (> 300 chars) on `planner_tasks` -> `PERMISSION_DENIED`
8. Client-forged past `createdAt` timestamp (`!= request.time`) -> `PERMISSION_DENIED`
9. Non-admin creating or deleting `/resources/r1` -> `PERMISSION_DENIED`
10. Non-admin updating `/reports/rep1` status to `'resolved'` -> `PERMISSION_DENIED`
11. Admin attempting to mutate or delete an existing `/admin_audit_logs/log1` -> `PERMISSION_DENIED`
12. Invalid document ID containing path-injection characters on single-doc target -> `PERMISSION_DENIED`
