# LUMIO (Task 6 — Individual Learning Platform)

> *Learn. Practice. Achieve. Connect.*

**Status:** **Milestones 0–10 Implemented & Verified Locally** (Concept C — *Playful & Gamified*, WCAG 2.2 AA contrast audited).

## Core Features Implemented
- **Identity & Privacy (M2):** Registration, login/logout, dual-mode **Supabase SSR** + signed HttpOnly local dev fallback, opt-in public profiles (`/u/[username]`), privacy controls (`/settings/privacy`), and `BEFORE DELETE` anonymization SQL triggers.
- **Course Catalog & Authoring (M3):** Search, category/difficulty/price filters, sorting (`/courses`), course details (`/courses/[slug]`), and instructor draft/publish studio (`/instructor`).
- **Enrollment & Commerce (M4):** Free enrollment, clearly labeled **Demo Checkout** (`/checkout/[slug]`) with server-side integer paise pricing, idempotency keys, and immutable order history (`/orders`).
- **Learning Engine & Assessments (M5, M7):** Curriculum sidebar, lesson player (`/learn/[slug]`), private notes, server-graded quizzes (answer keys never sent to client), and automatic certificate issuance.
- **Coding Playground (M6):** Live sandboxed HTML/CSS `<iframe sandbox="allow-scripts">` preview (`/playground`), saved drafts, and honest `503 RUNNER_UNAVAILABLE` state for Python/Java/JS until `CODE_RUNNER_URL` is configured.
- **Gamification (M8):** Append-only idempotent XP ledger, derived levels, timezone-aware daily streaks, badges, and achievements (`/achievements`).
- **Community & Admin (M9–M10):** Learner feed (`/community`) with posts, reactions, replies, bidirectional blocking, confidential reporting, admin moderation API (`/api/admin`), public certificate verification (`/verify/[verificationId]`), `sitemap.xml`, and `robots.txt`.

## Verification Summary
- `npm run typecheck` — **PASSED** (`0 errors`)
- `npm run lint` — **PASSED** (`0 errors, 0 warnings`)
- `npx vitest run` — **PASSED** (`19/19 tests`, incl. Razorpay HMAC-SHA256 verification)
- `npm run build` — **PASSED** (`27/27` routes)
- **Live browser E2E QA** (desktop `1280×800` & mobile `390×844`) — **PASSED** (`0` console errors, `0` horizontal overflow)
- **Live Supabase (`lumio` schema, 29 tables)** — **PASSED** (`HTTP 200 OK` for both `anon` & `service_role`)
- **Razorpay Test Mode (`rzp_test_...`)** — **PASSED** (`HTTP 200 AUTHENTICATED OK`, Checkout + HMAC-SHA256 verify + idempotent webhook APIs)

## Quick Start
```bash
npm install
npm run dev
# Open http://localhost:3000
```
Copy `.env.example` to `.env.local` to connect hosted Supabase, a self-hosted code runner (`CODE_RUNNER_URL`), or email (`RESEND_API_KEY`).

## Documentation
- [`docs/PREREQUISITE_AUDIT.md`](./docs/PREREQUISITE_AUDIT.md)
- [`docs/IMPLEMENTATION_PLAN.md`](./docs/IMPLEMENTATION_PLAN.md)
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md)
- [`docs/DATABASE_DESIGN.md`](./docs/DATABASE_DESIGN.md)
- [`docs/SECURITY.md`](./docs/SECURITY.md)
- [`docs/EXECUTION_SANDBOX.md`](./docs/EXECUTION_SANDBOX.md)
- [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md)
- [`docs/TESTING.md`](./docs/TESTING.md)
- [`docs/DECISIONS.md`](./docs/DECISIONS.md)
- [`docs/ASSET_LICENSES.md`](./docs/ASSET_LICENSES.md)
