# LUMIO — Architecture Decision Records (ADRs)

**Date:** 2026-12-19
**Status:** Proposed for owner review (Milestone 0)

---

## ADR-001: Modular Monolith Architecture
- **Decision:** Build LUMIO as a single Next.js App Router modular monolith organized by domain (`src/features/{identity,catalog,authoring,enrollment,learning,playground,assessments,gamification,community,messaging,commerce,certificates,notifications,admin}`).
- **Why:** Matches spec Section 8.1 ("avoid unnecessary complexity / no microservices without demonstrated need"). Keeps type sharing, server actions, validation, and deployments simple on free/low-cost infrastructure.
- **Trade-off:** Code execution is the **one** exception — untrusted learner code runs in a separate isolated runner service (ADR-004).

## ADR-002: Uniform UUID Primary Keys & Composite Foreign Keys
- **Decision:** Use `UUID` (`gen_random_uuid()`) consistently for every primary key and foreign key, matching Supabase `auth.users.id` (`UUID`). Use composite unique/foreign keys wherever a child record must belong to the same parent (e.g., `(course_id, lesson_id)`, `(quiz_id, question_id, option_id)`, `(challenge_id, test_case_id)`).
- **Why:** Eliminates ID-type mismatches, prevents cross-parent reference bugs, and supports strict PostgreSQL RLS parent-ownership policies.

## ADR-003: Dual-Layer Authorization (Server Checks + PostgreSQL RLS)
- **Decision:** Enforce authorization in both Next.js Server Actions/Route Handlers AND PostgreSQL Row Level Security (`ENABLE` + `FORCE ROW LEVEL SECURITY` on user-facing tables, least-privilege grants for `anon`/`authenticated`).
- **Why:** Frontend link hiding is never security. Defense-in-depth guarantees cross-user isolation even if a query or route forgets a filter.

## ADR-004: Isolated Code Execution (Never in Next.js)
- **Decision:**
  - **HTML/CSS (+ optional preview JS):** Strictly sandboxed `<iframe sandbox="allow-scripts">` with restrictive CSP and no `allow-same-origin`.
  - **Interactive Python exploration (optional client helper):** Pyodide (MPL-2.0) in a Web Worker — clearly labeled *client-side exploration only*.
  - **Authoritative Submit / Grading (Python, Java, JS):** Dedicated isolated runner container (**Judge0 CE** GPLv3 or self-hosted **Piston** MIT) running on a separate Linux host/container with no DB credentials, no app secrets, no outbound network, and strict CPU/memory/PID/wall-clock caps.
  - **When no runner is configured:** Return explicit `503 RUNNER_UNAVAILABLE` and display an honest unavailable notice — **never** fake execution or simulate passing tests.
- **Why:** Satisfies spec Section 4.7 mandatory security rule. Public Piston API (`emkc.org`) is whitelist-only for non-commercial educational apps and cannot be relied on.

## ADR-005: Append-Only, Idempotent XP Ledger & Derived Levels
- **Decision:** Never store mutable client-controlled XP totals. Record every reward in an append-only `xp_ledger` table with a `UNIQUE (user_id, idempotency_key)` constraint and server-verified source event reference. Derive levels from `SUM(amount)` (or a trigger-maintained read projection only when needed for performance).
- **Why:** Prevents replay attacks, lesson-toggle farming, and arbitrary client XP forgery.

## ADR-006: Individual-Only Platform (No Multi-Tenant Organizations)
- **Decision:** Explicitly exclude `organizations`, `schools`, `teams`, enterprise assignments, and B2B tenant billing tables/routes. Capabilities (`learner`, `instructor`, `admin`) are assigned per individual user via `user_capabilities`.
- **Why:** Direct requirement from spec Section 1.2 and Section 19 rule 8.

## ADR-007: Public Profile Isolation from Private Account Data
- **Decision:** Separate private account fields (`auth.users.email`, phone, legal name, billing, enrollments, scores, notes, DMs) from public community profile fields (`display_name`, `avatar_url`, `bio`, `skills`, opt-in `leaderboard_visible`, opt-in `show_public_achievements`). Enforce via separate tables/views (`profiles` vs `user_privacy_settings`) and explicit column projections in server queries and RLS.
- **Why:** Spec Section 4.2 mandates privacy by default and zero leakage of private fields on public APIs.

## ADR-008: Sequenced Delivery of Direct Messaging
- **Decision:** Ship community posts, comments, reactions, follows, blocking, reporting, and moderation first inside Milestone 9. Keep direct messaging (`conversations`, `conversation_members`, `messages`, `message_requests`) behind a dedicated sub-gate and separate security test suite.
- **Why:** Spec Section 4.11 explicitly recommends sequencing DMs separately if security/privacy/abuse risk warrants extra verification.

## ADR-009: Three Isolated Static Design Prototypes (Milestone 1)
- **Decision:** Build Concepts A (*Editorial & Minimal*), B (*Modern & Dynamic*), and C (*Playful & Gamified*) as isolated, zero-dependency HTML/CSS/JS prototypes in `Lumino/design-prototypes/concept-{a,b,c}/` covering all 7 required screens with responsive desktop/mobile layouts, realistic fictional data, and local interactive states.
- **Why:** Honors spec Section 7.4 ("Keep prototype work isolated from production code and avoid unnecessary database/dependency decisions") and keeps `Lumino/` completely clean until the user approves A, B, C, or a combination.

## ADR-010: Integer Minor Currency Units & Immutable Order Snapshots
- **Decision:** Store all prices, order totals, payment amounts, and refunds as integer minor units (`amount_minor BIGINT`, e.g., paise) alongside an explicit ISO-4217 `currency` code (e.g., `INR`). Snapshot course title, slug, and price at order creation time inside `order_items`.
- **Why:** Avoids floating-point rounding bugs and preserves financial/receipt accuracy if course pricing or titles change later.

## ADR-011: Confirmed Brand Name (`LUMIO`) & Approved Visual Direction (`Concept C — Playful & Gamified`)
- **Decision:** Use **LUMIO** as the product brand name (folder remains `Lumino/` to avoid breaking paths). Build the production UI on **Concept C — Playful & Gamified** with WCAG 2.2 AA contrast corrections (`#1E1B2E` ink on coral `#FF6B4A` → `5.96:1`; deep teal `#0F766E` with white → `5.47:1`), `prefers-reduced-motion` support, and calmer surfaces inside long-form lesson/coding screens.
- **Why:** Explicitly approved by the project owner after Milestone 1 design exploration.
