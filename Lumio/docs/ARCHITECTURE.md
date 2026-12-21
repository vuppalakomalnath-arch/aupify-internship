# LUMIO — System Architecture

**Style:** Modular Monolith (Next.js App Router + TypeScript strict + Supabase PostgreSQL/Auth/Storage)
**Isolated Sidecar:** Dedicated Code Execution Runner (only when configured & approved; never runs learner code in Next.js)
**Scope:** Individual learning platform ONLY (no organizations, schools, colleges, or enterprise tenants)

---

## 1. High-Level Architecture Diagram

```mermaid
flowchart TB
  subgraph Client["Browser / Responsive Client"]
    UI["Next.js App Router UI<br/>(Desktop & Mobile)"]
    Preview["Sandboxed HTML/CSS/JS Preview<br/>iframe sandbox='allow-scripts'"]
    PyWorker["Optional Client Python Explorer<br/>(Pyodide Web Worker — non-authoritative)"]
  end

  subgraph App["LUMIO Modular Monolith (Next.js Server)"]
    MW["Middleware / Auth Session Refresh<br/>(@supabase/ssr)"]
    SA["Server Actions & Route Handlers<br/>(Zod Validation + AuthZ + Rate Limits)"]
    Domains["Domain Modules (src/features/*)"]
    WH["Webhook Handlers<br/>(Signature Verification + Idempotency)"]
  end

  subgraph Data["Supabase Platform (PostgreSQL 17)"]
    Auth["Supabase Auth<br/>(Email/Password, Verify, Recovery)"]
    PG["PostgreSQL + RLS<br/>(ENABLE + FORCE RLS, Composite FKs)"]
    Storage["Supabase Storage<br/>(Private Buckets + Signed URLs)"]
    RT["Supabase Realtime<br/>(Notifications / Feed — Selective)"]
  end

  subgraph External["Isolated / External Services"]
    Runner["Isolated Code Runner<br/>(Judge0 CE or self-hosted Piston)<br/>No DB creds, No outbound net"]
    Pay["Payment Provider<br/>(Demo Mode in dev; Razorpay/Stripe later)"]
    Email["Email Provider<br/>(Optional: Resend Free 100/day)"]
    Video["Video Hosting<br/>(TBD: YouTube Unlisted / Stream / Mux)"]
  end

  UI --> MW --> SA --> Domains
  UI -. "Client-only live preview" .-> Preview
  UI -. "Optional non-graded Run" .-> PyWorker
  Domains --> PG
  Domains --> Auth
  Domains --> Storage
  Domains --> RT
  Domains -. "Authoritative Submit Jobs" .-> Runner
  Domains --> Email
  UI -. "Playback Embed / Signed Stream" .-> Video
  Pay --> WH --> Domains
```

---

## 2. Domain Module Boundaries (`src/features/*`)

Each domain owns its Zod schemas, server queries/mutations, policy helpers, and UI components. Cross-domain calls go through exported domain service functions — never direct table writes from unrelated UI components.

| Domain | Folder | Core Responsibilities |
|---|---|---|
| **Identity & Privacy** | `identity` | Registration/login/verify/recovery, profiles, `user_capabilities`, public-vs-private projection, privacy & notification prefs, account deletion/anonymization |
| **Course Catalog** | `catalog` | Published course discovery, search, filters (category/tag/difficulty/free-paid), sorting, pagination, course details, prerequisites, eligible learner reviews |
| **Course Authoring** | `authoring` | Instructor workspace, course CRUD, sections/lessons reorder, resource metadata, draft/review/published/archived lifecycle, content versioning |
| **Enrollment & Entitlements** | `enrollment` | Free enrollment, paid entitlement checks, access-control gate before serving protected lesson content or signed URLs |
| **Learning Engine** | `learning` | Lesson player (video/text/download/interactive), curriculum nav, resume state, bookmarks, private notes, server-verified progress & completion |
| **Coding Playground & Practice Lab** | `playground` | Editor wrapper (lazy-loaded), HTML/CSS sandboxed preview, challenge runner adapter, custom input, visible/hidden test orchestration, saved drafts, submissions |
| **Assessments** | `assessments` | Quizzes (MCQ/multi/true-false/short-answer), attempt limits, timers, server-side answer key grading, assignments, submissions, instructor feedback |
| **Gamification** | `gamification` | Append-only `xp_ledger`, derived levels, timezone-aware streaks, badges, daily/weekly goals, opt-in privacy-safe leaderboards |
| **Community & Moderation** | `community` | Feed, posts, comments/replies, reactions, follows, course discussions, blocking, reporting, admin moderation queue |
| **Direct Messaging** | `messaging` | *(Sequenced sub-gate in Milestone 9)* Message permissions, first-contact requests, participant-only threads, blocking/reporting |
| **Commerce** | `commerce` | Server-side price calculation (minor units), orders, immutable order snapshots, payment records, refunds, idempotent webhook processing, labeled demo checkout |
| **Certificates** | `certificates` | Server-verified completion eligibility, unique verification ID, public minimal verification page, revocation/audit history |
| **Notifications** | `notifications` | In-app notifications, read/unread state, user preferences, optional email delivery adapter |
| **Administration** | `admin` | User capability management, course review/publish, report queue, moderation actions, order visibility, `admin_audit_logs` |

---

## 3. Request & Authorization Lifecycle

1. **Client Request** arrives at Next.js App Router (Server Component, Server Action, or Route Handler).
2. **Session Validation:** `@supabase/ssr` reads HttpOnly cookies and verifies the user with `supabase.auth.getUser()` (never trust `getSession()` alone on the server).
3. **Input Validation:** Parse payload with strict **Zod** schema; reject unknown or privileged fields (`role`, `xp`, `price`, `status`, `owner_id`).
4. **Rate Limiting:** Check sliding-window rate limiter on auth, posts, comments, reactions, follows, messages, code runs, and checkout endpoints.
5. **Authorization Check:** Verify user capability + resource ownership/entitlement in server logic **AND** rely on PostgreSQL RLS as the second boundary.
6. **Atomic Mutation:** Execute multi-step writes (order → payment → entitlement; completion → XP ledger → streak → badge event) inside a PostgreSQL transaction / RPC with idempotency keys.
7. **Minimal Projection:** Return only fields the caller is authorized to view; strip emails, hidden test cases, quiz answer keys, and internal audit data.
8. **Audit Logging:** Record sensitive actions (admin edits, role changes, moderation, certificate revocation, refunds, XP adjustments) in `admin_audit_logs`.

---

## 4. Caching & Performance Boundaries

- **Public & Safe to Cache:** Published catalog pages, course details (public fields only), category lists, public certificate verification responses. Revalidate via tags when instructors/admins publish or archive.
- **Never Shared-Cached (`no-store`):** Dashboards, lesson progress, private notes/bookmarks, enrollments, quiz attempts, coding drafts/submissions, community personalized feeds (affected by blocks), DMs, notifications, orders, admin panels.
- **Lazy Loading:** Code editor, syntax highlighting, and optional Pyodide worker load only on `/playground` and coding-lesson routes — never bundled on landing or catalog pages.

---

## 5. Error & Recovery Strategy

- Domain errors map to structured codes (`UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `VALIDATION_ERROR`, `RATE_LIMITED`, `CONFLICT`, `RUNNER_UNAVAILABLE`, `PAYMENT_UNVERIFIED`).
- Route-level `error.tsx`, `loading.tsx`, and `not-found.tsx` boundaries prevent blank screens.
- Honest degraded states: if the isolated code runner is offline, show `Runner unavailable` and preserve the learner's saved draft locally/server-side. If payment integration is disabled, display a clear `Demo checkout — no real payment processed` banner.
