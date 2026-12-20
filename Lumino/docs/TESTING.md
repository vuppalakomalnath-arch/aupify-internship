# LUMIO — Testing Strategy & Status Matrix

**Status:** Milestone 0 — **0 application tests implemented or executed** (no app code exists yet).
All results below are honestly marked `NOT IMPLEMENTED` / `NOT EXECUTED`.

---

## 1. Unit Tests (Vitest — Milestone 2+)
| Test Area | Target Milestone | Status |
|---|---|---|
| XP ledger rules & idempotency key generation | M8 | NOT IMPLEMENTED |
| Streak calculation across timezones & DST transitions | M8 | NOT IMPLEMENTED |
| Course completion percentage & eligibility rules | M5 | NOT IMPLEMENTED |
| Quiz objective grading (single/multi/boolean) | M7 | NOT IMPLEMENTED |
| Enrollment entitlement checks | M4 | NOT IMPLEMENTED |
| Server-side price calculation (minor units / currency) | M4 | NOT IMPLEMENTED |
| Capability & permission helpers | M2 | NOT IMPLEMENTED |
| Zod request & upload metadata validation | M2–M3 | NOT IMPLEMENTED |

## 2. Integration & Security Tests (PostgreSQL RLS + API — Milestone 2+)
| Scenario | Expected Result | Status |
|---|---|---|
| Cross-user read/update/delete on private notes, bookmarks, drafts, progress | Denied (0 rows / `403`) | NOT IMPLEMENTED |
| Learner attempts instructor or admin mutation (`user_capabilities`, course publish) | Denied | NOT IMPLEMENTED |
| Instructor accesses another instructor's draft course | Denied | NOT IMPLEMENTED |
| Unenrolled learner reads protected lesson or signed storage URL | Denied | NOT IMPLEMENTED |
| Client requests `quiz_options.is_correct` or hidden `coding_test_cases` | Denied | NOT IMPLEMENTED |
| Client submits forged XP, completion, score, price, or payment status | Rejected / Ignored | NOT IMPLEMENTED |
| Duplicate payment webhook replay (`webhook_events.event_id`) | Idempotent no-op | NOT IMPLEMENTED |
| Blocked user attempts follow, comment, reply, or DM | Denied | NOT IMPLEMENTED |
| Public profile API response inspection | Zero email/phone/private history leakage | NOT IMPLEMENTED |
| Sandbox resource exhaustion / network access / fork bomb test | Blocked / timed out safely | NOT IMPLEMENTED |

## 3. End-to-End Tests (Playwright — Desktop & Mobile)
| Journey | Target Milestone | Status |
|---|---|---|
| Prototype visual & responsive screenshot capture (Concepts A, B, C) | M1 | NOT EXECUTED |
| Registration → enroll → lesson → quiz → verified XP & resume | M5–M8 | NOT IMPLEMENTED |
| Course purchase via verified test webhook → entitlement | M4 | NOT IMPLEMENTED |
| Instructor create → preview → publish course | M3 | NOT IMPLEMENTED |
| Coding challenge run/submit (or honest `RUNNER_UNAVAILABLE` state) | M6 | NOT IMPLEMENTED |
| Community post → reply → report → block | M9 | NOT IMPLEMENTED |
| Responsive mobile navigation (`360px`, `390px`, `768px`, `1280px`, `1440px`) | M1, M10 | NOT IMPLEMENTED |
