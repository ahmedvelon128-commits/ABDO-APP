# Security Specification — University Study Hub Firestore Rules

## 1. Data Invariants
1. **Default Deny**: All unknown paths are denied by a top-level catch-all rule.
2. **Public Course Access Without Login**: Published `subjects` (`isPublished == true`) and published `lectures` (`isPublished == true`) are readable by any student (authenticated or unauthenticated) so the standalone URL works on any phone or desktop with no login required.
3. **Admin-Only Content Mutations**: Only a verified administrator (`email_verified == true` and either listed in `/admins/{uid}` or matching the bootstrapped owner email) can create, update, or delete `subjects` or `lectures`.
4. **Referential Integrity**: A `Lecture` cannot be created unless its referenced parent `Subject` document exists in `/subjects/{subjectId}`.
5. **Private Progress Isolation**: Each `/study_progress/{userId}` document belongs strictly to `userId == request.auth.uid` (verified user), stores zero PII, and cannot be read or modified by any other user.
6. **Temporal Integrity & Immutability**: `createdAt` and `updatedAt` MUST equal `request.time` on create; `createdAt` and `userId`/`subjectId` are immutable on update.
7. **Strict Boundaries & No Ghost Fields**: Every write validates exact keys (`hasAll` / `hasOnly` / `affectedKeys().hasOnly()`), strict types, string length bounds, ID regexes, and array size bounds.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Unauthenticated Lecture Creation**: Unauthenticated client attempts `create` on `/lectures/econ-lec-2`.
2. **Non-Admin Subject Tampering**: Signed-in student attempts `update` on `/subjects/economics` to alter `description`.
3. **Ghost Field / Shadow Update**: Admin attempts `update` on `/subjects/economics` adding undeclared field `isFeatured: true`.
4. **Email Spoofing (Unverified Admin Email)**: Token has `email == "ahmedvelon128@gmail.com"` but `email_verified == false`.
5. **Cross-User Progress Read (PII/Privacy Leak)**: User A attempts `get` on `/study_progress/userB`.
6. **Cross-User Progress Identity Spoofing**: User A attempts `create` on `/study_progress/userA` with `userId: "userB"`.
7. **Client-Side Admin Escalation**: Student attempts `create` on `/admins/{uid}` with `{ role: "admin" }`.
8. **Orphaned Lecture Write**: Admin attempts `create` on `/lectures/orphan-1` with `subjectId: "nonexistent_subject"`.
9. **ID Poisoning Attack**: Client attempts `create` on `/study_progress/../../etc/passwd` or 500-char ID.
10. **Array Exhaustion (Denial of Wallet)**: User attempts to write `bookmarkedTerms` with 500 entries (limit is 50) or non-string first element.
11. **Timestamp Forgery**: User attempts to set `createdAt` to a client-chosen past timestamp instead of `request.time`.
12. **Unpublished Draft Scraping**: Unauthenticated user attempts `list` on `/lectures` without filtering `where('isPublished', '==', true)`.
