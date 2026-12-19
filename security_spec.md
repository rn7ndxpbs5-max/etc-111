# ETC — Firestore Security Specification

## 1. Data Invariants
1. **Default Deny**: No collection is readable or writable unless explicitly permitted by a matching rule.
2. **Identity & Privilege Isolation**: Only the verified bootstrap owner (`email_verified == true && email == 'ah7me3d2007@gmail.com'`) or an active user record in `/users/{uid}` can perform staff actions. Users can never self-assign or elevate `role` or `active`.
3. **Public Inquiry Privacy (PII Isolation)**: `rfp_requests`, `contact_messages`, and `job_applications` accept strictly validated anonymous `create` operations with `status: 'new'` and `privacyAccepted: true`, and strictly forbid public `get`, `list`, `update`, or `delete`.
4. **Publication Gate**: Public `get` and `list` on `/articles` and `/job_openings` require `resource.data.status == 'published'`. Newly proposed services in `/services` stay in `draft` until explicitly approved and published by an authorized administrator.
5. **Immutable Audit Trail**: `/audit_logs` records can only be created by verified staff (`actorUid == request.auth.uid`) and can never be updated or deleted.
6. **Strict Schema & Volumetric Bounds**: Every `create` uses `hasAll` + `hasOnly` and every `update` uses a named action check + `affectedKeys().hasOnly(...)` wrapped by `isValid*()` helper validation with mandatory string `.size()` and array `.size()` caps.

## 2. Adversarial ("Dirty Dozen") Test Payloads
1. **Self-Role Escalation**: Unauthenticated or non-owner writing `/users/{uid}` with `{ role: 'owner', active: true }` -> `PERMISSION_DENIED`.
2. **Email Spoof Attack**: Signed-in user with `email: 'ah7me3d2007@gmail.com'` and `email_verified: false` reading `/rfp_requests` -> `PERMISSION_DENIED`.
3. **Shadow Field Injection on RFP**: Public create to `/rfp_requests/{id}` with extra field `internalNotes: 'approved'` -> `PERMISSION_DENIED`.
4. **RFP State Shortcutting**: Public create to `/rfp_requests/{id}` with `status: 'proposal_sent'` -> `PERMISSION_DENIED`.
5. **RFP Without Privacy Consent**: Public create to `/rfp_requests/{id}` with `privacyAccepted: false` -> `PERMISSION_DENIED`.
6. **PII Scraping on RFPs**: Public or unauthorized signed-in `list` on `/rfp_requests` -> `PERMISSION_DENIED`.
7. **PII Scraping on Contacts**: Non-staff `get` on `/contact_messages/{id}` -> `PERMISSION_DENIED`.
8. **ID Poisoning**: Creating document with 200-char ID or invalid symbols (`../admin`) -> `PERMISSION_DENIED`.
9. **Oversized String DoS**: Submitting `/contact_messages/{id}` with `message` length > 3000 -> `PERMISSION_DENIED`.
10. **Draft Article Leakage**: Public `get` or `list` on `/articles` where `status == 'draft'` -> `PERMISSION_DENIED`.
11. **Audit Log Tampering**: Even owner attempting `update` or `delete` on `/audit_logs/{id}` -> `PERMISSION_DENIED`.
12. **Actor Spoofing in Audit Log**: Staff creating `/audit_logs/{id}` with `actorUid != request.auth.uid` -> `PERMISSION_DENIED`.
