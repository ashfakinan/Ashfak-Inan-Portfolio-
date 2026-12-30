# Portfolio CMS Security Specification

## 1. Data Invariants
- Public visitors may read `/portfolio_config/profile`, `/projects/*`, `/capabilities/*`, `/experience/*`, and `/social_links/*` to render the customer-facing portfolio.
- Only the verified admin identity (`request.auth.token.email == 'ashfakinan26@gmail.com' && request.auth.token.email_verified == true`) may create, update, or delete any portfolio document.
- Every document write must enforce strict allowed/required keys, type checks, string/array size caps, `updatedAt == request.time`, and `updatedBy == request.auth.uid`.
- All document IDs must satisfy `^[a-zA-Z0-9_\-]+$` and be at most 128 characters.
- No URL fields allow `javascript:` or `data:` schemes (validated both in client validation and safe rendering).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Unauthenticated project create**: Missing `request.auth` -> `PERMISSION_DENIED`.
2. **Non-admin signed-in user update**: Authenticated as `attacker@example.com` -> `PERMISSION_DENIED`.
3. **Unverified admin email spoof**: `email == 'ashfakinan26@gmail.com'` with `email_verified == false` -> `PERMISSION_DENIED`.
4. **Shadow field injection on create**: Extra key `isSuperAdmin: true` on `/projects/p1` -> `PERMISSION_DENIED`.
5. **Shadow field injection on update**: Extra key `role: 'owner'` on `/portfolio_config/profile` -> `PERMISSION_DENIED`.
6. **ID poisoning**: Document ID exceeding 128 chars or containing spaces/symbols -> `PERMISSION_DENIED`.
7. **Timestamp forgery**: Client-supplied `updatedAt` != `request.time` -> `PERMISSION_DENIED`.
8. **Author UID spoofing**: `updatedBy` != `request.auth.uid` -> `PERMISSION_DENIED`.
9. **Oversized string payload**: `doorSummary` > 500 chars -> `PERMISSION_DENIED`.
10. **Unbounded array payload**: `deliverables` list with > 10 items -> `PERMISSION_DENIED`.
11. **Invalid enum value**: `accent: 'purple'` instead of `'amber' | 'blue'` -> `PERMISSION_DENIED`.
12. **Type poisoning on update**: Updating `order` to a string `"first"` -> `PERMISSION_DENIED`.
