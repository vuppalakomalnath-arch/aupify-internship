# LUMIO — Database Design & Data Retention Policy

**Engine:** Supabase PostgreSQL (PG 17 default; compatible with PG 15+ column-specific `ON DELETE SET NULL (col)`)
**Status:** Logical-to-physical blueprint — **no SQL migrations created yet** (waiting for design approval & Milestone 2 start)
**ID Strategy:** Uniform `UUID` (`gen_random_uuid()`) across all primary and foreign keys, matching `auth.users(id)`.
**Money Strategy:** Integer minor units (`amount_minor BIGINT`, e.g., paise) + explicit ISO-4217 `currency TEXT` (`'INR'`, `'USD'`, etc.).
**Timestamp Strategy:** All timestamps stored as `TIMESTAMPTZ` in UTC; user IANA timezone stored on `profiles.timezone` (default `'UTC'`) for streak/daily-goal boundaries.

---

## 1. Schema Inventory by Domain

### 1.1 Identity & Privacy
| Table | PK | Key Columns & Constraints | Deletion / Retention |
|---|---|---|---|
| `profiles` | `id UUID` (`FK → auth.users.id ON DELETE SET NULL` or soft-deactivation before auth delete) | `display_name`, `username UNIQUE`, `avatar_url`, `bio`, `skills TEXT[]`, `timezone TEXT DEFAULT 'UTC'`, `is_deactivated BOOLEAN DEFAULT FALSE`, `is_user_deleted BOOLEAN DEFAULT FALSE`, `created_at`, `updated_at` | On account delete: `BEFORE DELETE ON auth.users` trigger sets `display_name = 'Deleted Learner'`, clears `bio`/`avatar_url`/`skills`, sets `is_deactivated = TRUE`, `is_user_deleted = TRUE` — keeps public history/certificates consistent without storing PII. *(Use dedicated `id` PK without `ON DELETE CASCADE` so anonymization survives auth deletion.)* |
| `user_capabilities` | `(user_id, capability)` | `capability CHECK IN ('learner','instructor','admin')`, `granted_by UUID`, `granted_at` | `ON DELETE CASCADE` on `user_id`; `ON DELETE SET NULL` on `granted_by`. Admin-only writes. |
| `user_privacy_settings` | `user_id UUID` | `show_public_profile BOOLEAN DEFAULT FALSE`, `show_public_achievements BOOLEAN DEFAULT FALSE`, `leaderboard_opt_in BOOLEAN DEFAULT FALSE`, `dm_policy CHECK IN ('everyone','following','nobody') DEFAULT 'following'` | `ON DELETE CASCADE`. Privacy-by-default (`FALSE` until learner opts in). |
| `user_notification_preferences` | `user_id UUID` | `in_app_replies`, `in_app_follows`, `in_app_course`, `email_digest`, `email_announcements` (defaults conservative) | `ON DELETE CASCADE`. |

*Strict separation:* `email`, `phone`, and auth metadata live in `auth.users` — **never** duplicated into public `profiles`.

### 1.2 Courses & Authoring
| Table | PK | Key Columns & Constraints | Deletion / Retention |
|---|---|---|---|
| `course_categories` | `id UUID` | `slug UNIQUE`, `name`, `description`, `sort_order` | `ON DELETE RESTRICT` when courses exist. |
| `courses` | `id UUID` | `slug UNIQUE`, `category_id`, `owner_id`, `title`, `difficulty`, `price_minor BIGINT >= 0`, `currency`, `status CHECK IN ('draft','in_review','published','archived')`, `version INT`, `published_at` | Archive rather than hard delete once enrollments/orders exist (`ON DELETE RESTRICT`). |
| `course_instructors` | `(course_id, user_id)` | `role CHECK IN ('owner','co_instructor')` | `CASCADE` on `course_id`; `RESTRICT` on last owner delete. |
| `course_sections` | `id UUID` | `course_id`, `title`, `position`, `UNIQUE (course_id, id)` | `ON DELETE CASCADE` on `course_id` (draft only). |
| `lessons` | `id UUID` | `course_id`, `section_id`, `type CHECK IN ('video','article','download','external','coding','quiz','assignment')`, `is_preview`, `is_published`, `position`, **Composite FK** `(course_id, section_id) → course_sections(course_id, id)`, `UNIQUE (course_id, id)` | Soft-archive published lessons to preserve `lesson_progress`. |
| `lesson_assets` | `id UUID` | `lesson_id`, `storage_bucket`, `storage_path`, `mime_type`, `byte_size`, `is_protected` | `ON DELETE CASCADE` on `lesson_id`; storage cleanup job removes orphan objects. |
| `course_prerequisites` | `(course_id, prerequisite_course_id)` | `CHECK (course_id <> prerequisite_course_id)` | `ON DELETE CASCADE`. |
| `course_reviews` | `id UUID` | `course_id`, `user_id`, `rating INT 1..5`, `body`, `UNIQUE (course_id, user_id)` | Only eligible enrolled learners can insert. Anonymize `user_id` or `SET NULL` on delete. |

### 1.3 Learning & Pathways
| Table | PK | Key Columns & Constraints | Deletion / Retention |
|---|---|---|---|
| `enrollments` | `id UUID` | `user_id`, `course_id`, `source CHECK IN ('free','order','admin_grant')`, `status`, `UNIQUE (user_id, course_id)` | Keep record for entitlement history; anonymize on account purge only when non-financial. |
| `lesson_progress` | `(user_id, lesson_id)` | `course_id`, `status CHECK IN ('not_started','in_progress','completed')`, `completed_at`, `verified_by`, **Composite FK** `(course_id, lesson_id) → lessons(course_id, id)` | Server-verified completion only. |
| `lesson_bookmarks` | `(user_id, lesson_id)` | `created_at` | `ON DELETE CASCADE`. |
| `lesson_notes` | `id UUID` | `user_id`, `lesson_id`, `content`, `timestamp_seconds`, `updated_at` | Strictly private to `user_id`; `ON DELETE CASCADE`. |
| `learning_pathways` | `id UUID` | `slug UNIQUE`, `title`, `description`, `is_published` | Archive when referenced. |
| `learning_path_courses` | `(pathway_id, course_id)` | `position INT` | `ON DELETE CASCADE`. |

### 1.4 Assessments
| Table | PK | Key Columns & Constraints | Deletion / Retention |
|---|---|---|---|
| `quizzes` | `id UUID` | `course_id`, `lesson_id NULL`, `version INT`, `pass_score_pct`, `max_attempts`, `time_limit_sec`, `UNIQUE (id, version)` | Immutable once attempts exist; edits create new version. |
| `quiz_questions` | `id UUID` | `quiz_id`, `type CHECK IN ('single','multi','boolean','short_text')`, `prompt`, `points`, `position`, `UNIQUE (quiz_id, id)` | Server-side only answer key column/table (`quiz_options.is_correct` never granted to `anon`/`authenticated`!). |
| `quiz_options` | `id UUID` | `quiz_id`, `question_id`, `label`, `is_correct BOOLEAN`, **Composite FK** `(quiz_id, question_id) → quiz_questions(quiz_id, id)` | Explicit column-level revoke: `REVOKE SELECT (is_correct) ON public.quiz_options FROM anon, authenticated;` — clients can never read answer keys. |
| `quiz_attempts` | `id UUID` | `quiz_id`, `quiz_version`, `user_id`, `attempt_number`, `score_pct`, `passed`, `started_at`, `submitted_at`, `UNIQUE (quiz_id, user_id, attempt_number)` | Preserve for academic integrity. |
| `quiz_answers` | `id UUID` | `attempt_id`, `question_id`, `selected_option_ids UUID[]`, `text_answer`, `points_awarded` | Owner-read (after grading) + instructor review. |
| `assignments` | `id UUID` | `course_id`, `lesson_id`, `instructions`, `max_points`, `rubric JSONB` | Preserve when submissions exist. |
| `assignment_submissions` | `id UUID` | `assignment_id`, `user_id`, `body`, `asset_path`, `status`, `submitted_at` | Owner + course instructor only. |
| `submission_feedback` | `id UUID` | `submission_id`, `reviewer_id`, `score`, `comment`, `created_at` | Immutable audit history of grading feedback. |

### 1.5 Coding Playground & Practice Lab
| Table | PK | Key Columns & Constraints | Deletion / Retention |
|---|---|---|---|
| `coding_challenges` | `id UUID` | `slug UNIQUE`, `course_id NULL`, `lesson_id NULL`, `language CHECK IN ('python','java','javascript','html_css')` *(where `'html_css'` pairs both HTML and CSS in one live-preview sandbox, covering all 5 spec languages)*, `difficulty`, `starter_code JSONB`, `instructions_md`, `is_published` | Preserve once submissions exist. |
| `coding_test_cases` | `id UUID` | `challenge_id`, `is_hidden BOOLEAN`, `stdin_text`, `expected_stdout`, `weight INT`, `UNIQUE (challenge_id, id)` | **Hidden tests (`is_hidden = TRUE`) NEVER readable by `anon`/`authenticated`**. Server-side RPC/service role only. |
| `code_execution_jobs` | `id UUID` | `user_id`, `challenge_id NULL`, `language`, `status CHECK IN ('queued','running','succeeded','failed','timeout','unavailable')`, `source_hash`, `stdout_truncated`, `stderr_truncated`, `duration_ms`, `memory_kb`, `created_at` | Auto-prune stdout/stderr after retention window (e.g., 30 days). |
| `coding_submissions` | `id UUID` | `challenge_id`, `user_id`, `job_id UUID`, `passed_count`, `total_count`, `all_passed BOOLEAN`, `source_code`, `created_at` | Owner + course instructor (if course challenge) only. |
| `saved_code_drafts` | `(user_id, challenge_id)` | `language`, `files JSONB`, `updated_at` | Private to `user_id`; `ON DELETE CASCADE`. |

### 1.6 Gamification
| Table | PK | Key Columns & Constraints | Deletion / Retention |
|---|---|---|---|
| `xp_ledger` | `id UUID` | `user_id`, `source_type`, `source_id UUID NULL`, `amount INT`, `idempotency_key TEXT`, `created_at`, `UNIQUE (user_id, idempotency_key)` | **Append-only.** No client `INSERT`/`UPDATE`/`DELETE`. Corrections are compensating negative/positive entries with admin audit log. |
| `streaks` | `user_id UUID` | `current_streak INT`, `longest_streak INT`, `last_active_local_date DATE`, `timezone TEXT`, `updated_at` | Server-computed from verified activity in user's local timezone. |
| `badges` | `id UUID` | `slug UNIQUE`, `name`, `description`, `icon_key`, `criteria JSONB` | Platform catalog (admin-managed). |
| `user_badges` | `(user_id, badge_id)` | `awarded_at`, `source_event_id UUID` | Server-awarded only; idempotent PK. |
| `learning_goals` | `id UUID` | `user_id`, `period CHECK IN ('daily','weekly')`, `target_units INT`, `is_active` | Owner-managed. |
| `achievement_events` | `id UUID` | `user_id`, `event_type`, `payload JSONB`, `idempotency_key UNIQUE`, `created_at` | Append-only event stream. |

*Levels are derived from `COALESCE(SUM(xp_ledger.amount), 0)` using a deterministic curve function so totals never drift out of sync.*

### 1.7 Community & Moderation
| Table | PK | Key Columns & Constraints | Deletion / Retention |
|---|---|---|---|
| `community_posts` | `id UUID` | `author_id`, `course_id NULL`, `body`, `visibility CHECK IN ('public','course')`, `status CHECK IN ('visible','hidden','removed')`, `created_at`, `updated_at` | Author edits own; moderators soft-remove. |
| `community_comments` | `id UUID` | `post_id`, `author_id`, `parent_comment_id NULL`, `body`, `status` | Parent-checked; soft-remove preserves thread structure. |
| `community_reactions` | `(target_type, target_id, user_id)` | `reaction_type CHECK IN ('like','helpful','celebrate')` | Owner toggles own. |
| `user_follows` | `(follower_id, following_id)` | `CHECK (follower_id <> following_id)` | `ON DELETE CASCADE`; hidden/blocked users excluded. |
| `user_blocks` | `(blocker_id, blocked_id)` | `CHECK (blocker_id <> blocked_id)` | `ON DELETE CASCADE`; strictly private to `blocker_id`. |
| `content_reports` | `id UUID` | `reporter_id`, `target_type`, `target_id`, `reason`, `status CHECK IN ('open','reviewing','resolved','dismissed')` | **Reporter identity is NEVER exposed to the reported user.** |
| `course_discussions` | `id UUID` | `course_id`, `post_id`, `lesson_id NULL` | Does not leak private enrollment lists. |

### 1.8 Direct Messaging *(Sequenced Milestone 9 sub-gate)* & Notifications
- `conversations`, `conversation_members (conversation_id, user_id)`, `messages (id, conversation_id, sender_id, body, created_at)`, `message_requests` — participant-only RLS, block-checked, no public indexing.
- `notifications (id, user_id, type, payload JSONB, is_read, created_at)` — strictly private to `user_id`.

### 1.9 Commerce & Certificates
| Table | PK | Key Columns & Constraints | Deletion / Retention |
|---|---|---|---|
| `orders` | `id UUID` | `order_ref UNIQUE`, `owner_id UUID NULL`, `is_user_deleted BOOLEAN DEFAULT FALSE`, `currency`, `subtotal_minor BIGINT`, `tax_minor BIGINT`, `total_minor BIGINT`, `status CHECK IN ('pending','paid','failed','refunded','cancelled','demo_placed')`, `CHECK (owner_id IS NOT NULL OR is_user_deleted = TRUE)` | On `auth.users` delete: `BEFORE DELETE` trigger sets `is_user_deleted = TRUE` and clears unnecessary PII while `ON DELETE SET NULL` sets `owner_id = NULL` (prevents CHECK constraint failure!). |
| `order_items` | `id UUID` | `order_id`, `course_id NULL`, `course_title_snapshot`, `course_slug_snapshot`, `unit_price_minor BIGINT`, `currency` | Immutable snapshots; `course_id ON DELETE SET NULL` preserves historical receipts. |
| `payments` | `id UUID` | `order_id`, `provider`, `provider_payment_id`, `amount_minor`, `currency`, `status`, `UNIQUE (provider, provider_payment_id)` | Server/webhook writes only; retained for financial audit. |
| `refunds` | `id UUID` | `payment_id`, `amount_minor`, `reason`, `status`, `provider_refund_id UNIQUE` | Server/admin only. |
| `course_entitlements` | `id UUID` | `user_id`, `course_id`, `order_id NULL`, `source`, `is_active`, `UNIQUE (user_id, course_id)` | Granted only after verified webhook or free enrollment. |
| `certificates` | `id UUID` | `verification_id UNIQUE`, `user_id NULL`, `display_name_snapshot`, `course_id NULL`, `course_title_snapshot`, `issuer_name_snapshot`, `issued_at`, `revoked_at NULL` | Immutable snapshots; public lookup exposes **only** verification details. |
| `certificate_verifications` | `id UUID` | `certificate_id`, `checked_at`, `result` | Append-only verification audit. |

### 1.10 Operations
- `admin_audit_logs (id, actor_id, action, target_type, target_id, reason, metadata JSONB, created_at)` — append-only; never deleted by user deletion.
- `moderation_actions (id, moderator_id, report_id, target_type, target_id, action, reason, created_at)` — append-only.
- `webhook_events (id, provider, event_id UNIQUE, event_type, payload_hash, processed_at, status)` — idempotency guard for payment webhooks.
- `rate_limit_buckets` (or Redis/Upstash free tier if added later) — server-side sliding window counters.

---

## 2. Parent-Ownership RLS Rules Summary

- **Never** blindly assume `auth.uid() = owner_id` on child tables.
- Child tables (`course_sections`, `lessons`, `lesson_assets`, `quiz_questions`, `quiz_options`, `quiz_answers`, `assignment_submissions`, `community_comments`, `messages`, `order_items`) verify ownership/entitlement via `EXISTS (...)` joining to their parent table.
- **Public catalog reads:** `anon` and `authenticated` may `SELECT` only rows where `courses.status = 'published'`.
- **Sensitive column protection:** `quiz_options.is_correct` and `coding_test_cases` rows with `is_hidden = TRUE` are completely denied to `anon` and `authenticated`.
- **Admin/Instructor checks:** Always verified via `public.has_capability(auth.uid(), 'admin')` / `course_instructors` with explicit `SET search_path = ''` on any `SECURITY DEFINER` helper.
