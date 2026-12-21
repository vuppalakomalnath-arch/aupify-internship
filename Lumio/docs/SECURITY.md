# LUMIO — Security, Privacy & Threat Model

**Status:** Milestone 0 baseline security specification (pre-implementation)

---

## 1. Threat Model Summary

| Threat | Impact | Mitigation | Verification Milestone |
|---|---|---|---|
| **Broken Access Control / IDOR** (reading another learner's notes, progress, quiz attempts, orders, DMs) | High | Dual-layer authorization: Server Action ownership checks + PostgreSQL `ENABLE` & `FORCE ROW LEVEL SECURITY` with parent-table `EXISTS` policies | M2, M5, M7, M9 |
| **Privilege Escalation** (learner granting self `instructor`/`admin` capability) | Critical | `user_capabilities` writes denied to `anon`/`authenticated`; server-side admin-only RPC with `admin_audit_logs` | M2, M10 |
| **Unpublished Course / Paid Content Leakage** | High | RLS requires `status = 'published'` for catalog reads and active `course_entitlements` (or `is_preview = TRUE`) for protected lessons and signed storage URLs | M3, M4, M5 |
| **XP / Streak / Score Forgery** | High | Append-only `xp_ledger` with `UNIQUE (user_id, idempotency_key)`; zero client XP writes; hidden quiz answers & coding tests kept server-side only | M7, M8 |
| **Payment Spoofing / Duplicate Webhooks** | Critical | Server-side price computation from DB; webhook HMAC signature verification; `webhook_events.event_id UNIQUE` idempotency; never grant entitlement from client redirect | M4 |
| **Arbitrary Code Execution / Sandbox Escape** | Critical | Zero execution inside Next.js or host shell. Dedicated isolated runner (`isolate` / Docker) with no DB creds, no secrets, no outbound network, hard CPU/mem/PID caps | M6 |
| **Public Profile PII Leakage** | High | Separate `profiles` (public fields only) from `auth.users` (email/phone) and `user_privacy_settings`. Explicit column projections in APIs | M2, M9 |
| **Community Harassment / Block Bypass** | High | Enforce `user_blocks` bidirectionally in feed/comment/follow/DM queries and RLS; keep `content_reports.reporter_id` hidden from reported users | M9 |
| **Malicious File Uploads** | High | Validate MIME type, extension, magic bytes, and max size server-side; store in private buckets with non-executable headers; serve via short-lived signed URLs | M3, M5, M9 |
| **Secret Exposure** | Critical | `.env*` gitignored; `.env.example` placeholders only; `SUPABASE_SERVICE_ROLE_KEY`, payment secrets, and runner keys never prefixed with `NEXT_PUBLIC_` | All |
| **Account Enumeration & Auth Abuse** | Medium | Uniform error messages on login/reset; rate limits; redirect allowlist validation on auth callbacks | M2 |

---

## 2. Database & RLS Security Standards

1. Every user-facing private or mutable table MUST enable **both** `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;` and `FORCE ROW LEVEL SECURITY;`.
2. Least-privilege grants: explicitly `REVOKE ALL ON TABLE ... FROM anon, authenticated;` before granting only required verbs (`SELECT`, `INSERT`, `UPDATE`, `DELETE`) and column subsets.
3. Every `SECURITY DEFINER` function MUST set `SET search_path = ''`, schema-qualify every identifier, and have `REVOKE EXECUTE ... FROM PUBLIC`.
4. Test both `USING` (read/target row) and `WITH CHECK` (inserted/updated row) for every policy — especially preventing a user from re-parenting a child item into another user's parent record.
5. Never expose `SUPABASE_SERVICE_ROLE_KEY` to browser code or client components.

---

## 3. Account Deletion & Anonymization Policy

- **Orders, Payments, Refunds, Certificates, Audit Logs:** Retained for financial/audit integrity with `owner_id` detached (`ON DELETE SET NULL`) via a `BEFORE DELETE ON auth.users` trigger that sets `is_user_deleted = TRUE` and strips unnecessary personal contact info.
- **Public Profile:** Anonymized (`display_name = 'Deleted Learner'`, clear avatar/bio/skills, `is_deactivated = TRUE`).
- **Private Notes, Bookmarks, Drafts, Privacy & Notification Prefs:** Hard deleted (`ON DELETE CASCADE`).
- **Community Posts/Comments:** Either soft-deleted or retained under anonymized author label per final privacy review.

---

## 4. Direct Messaging Gate (Milestone 9 Sub-Gate)

Before enabling DMs, all of the following must pass automated security tests:
- Sender respects recipient's `dm_policy` (`everyone`, `following`, `nobody`).
- Blocked users cannot message, react, or send requests in either direction.
- First-contact message requests enforce rate limits.
- Non-participants receive `403`/empty on any conversation or message query.
- Conversations and messages send `noindex, nofollow` and are excluded from sitemaps.
