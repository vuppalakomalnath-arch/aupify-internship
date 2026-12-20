# LUMIO — Implementation Plan

**Project:** Task 6 — Individual Learning Platform (`LUMIO`)
**Spec:** [`spec (1).md`](../spec%20(1).md)
**Current Phase:** **Milestone 1 Approved — Brand `LUMIO` & Concept C (*Playful & Gamified*) Selected**
**Next Step:** Begin **Milestone 2** (Platform Foundation, Auth, Schema & RLS) using Concept C design tokens with WCAG 2.2 AA contrast fixes.

---

## 1. Milestone Sequence & Gates

```mermaid
flowchart LR
  M0["M0: Prerequisite Audit<br/>& Docs (DONE)"]
  M1["M1: 3 Design Prototypes<br/>A / B / C + Screenshots"]
  G1{{"USER GATE:<br/>Approve A, B, C<br/>or Combination"}}
  M2["M2: Foundation,<br/>Auth, Schema & RLS"]
  M3["M3: Catalog &<br/>Instructor Authoring"]
  M4["M4: Enrollment &<br/>Commerce"]
  M5["M5: Learning Engine<br/>& Progress"]
  M6["M6: Coding Playground<br/>& Practice Lab"]
  M7["M7: Quizzes &<br/>Assignments"]
  M8["M8: Gamification<br/>(XP, Streaks, Badges)"]
  M9["M9: Community<br/>(+ DM Sub-Gate)"]
  M10["M10: Certificates,<br/>Admin & Release"]

  M0 --> M1 --> G1 --> M2 --> M3 --> M4 --> M5 --> M6 --> M7 --> M8 --> M9 --> M10
```

---

## 2. Detailed Milestone Breakdown

| Milestone | Scope & Key Deliverables | Dependencies | Acceptance Criteria |
|---|---|---|---|
| **M0 — Prerequisite Audit** *(DONE)* | Machine/repo audit, npm compatibility pins, free-tier & sandbox research, full docs suite | None | Zero app code, zero dependencies installed, zero migrations created. |
| **M1 — Design Exploration** *(DONE — Concept C Approved)* | 3 isolated prototypes in `Lumino/design-prototypes/concept-{a,b,c}/` + comparison hub. **Owner selected Concept C (Playful & Gamified)** and confirmed brand name **`LUMIO`**. WCAG 2.2 AA contrast & a11y fixes applied. | M0 review | **APPROVED:** Concept C selected; proceed to M2 when ready. |
| **M2 — Platform Foundation** | `git init` inside `Lumino/`, Next.js 16 + TS 5.9 + Tailwind 4 + Supabase SSR scaffold, `.env.example`, Supabase SQL migrations + `FORCE RLS` + seed data, email/password auth + verification + recovery, public-vs-private profile separation, privacy settings, error boundaries, cross-user RLS tests | M1 approval | Auth works; cross-user RLS tests pass; clean install, lint, typecheck, build pass. |
| **M3 — Catalog & Authoring** | Public catalog (search, category/tag/difficulty/free-paid filters, sort, pagination), course details, prerequisites, SEO metadata + sitemap/robots, instructor workspace, section/lesson builder, asset upload validation, draft/review/published/archived lifecycle | M2 | Instructors create/publish; learners see only published content; unpublished content blocked by RLS. |
| **M4 — Enrollment & Commerce** | Free enrollment, server-side price calculation (minor units), orders & immutable snapshots, labeled demo checkout (dev) OR approved Razorpay/Stripe integration, HMAC webhook verification + `webhook_events` idempotency, `course_entitlements` | M3 | Unverified client redirects cannot grant access; duplicate webhooks are no-ops. |
| **M5 — Learning Engine** | Lesson player (video/text/download/external), keyboard controls, curriculum nav, resume state, private bookmarks & notes, server-verified `lesson_progress` & course completion | M4 | Progress persists across sessions and cannot be forged by arbitrary client requests. |
| **M6 — Coding Playground & Practice Lab** | Lazy-loaded editor, Python/Java/JS/HTML/CSS, sandboxed HTML/CSS/JS live preview iframe, optional Pyodide client explorer, isolated runner adapter (Judge0 CE or self-hosted Piston) OR explicit `RUNNER_UNAVAILABLE` state, visible/hidden tests, drafts, submission history, Practice Lab filters | M5 + Runner decision | Execution only in approved isolated runner; resource limits/escape tests pass; never fakes runs. |
| **M7 — Assessments** | Quizzes (single/multi/boolean/short-answer), optional timer, attempt limits, server-side answer key grading (`is_correct` never exposed), assignments, submissions, instructor feedback, versioned quizzes | M5 | Answer keys remain server-side; attempt limits & grading enforced on server. |
| **M8 — Gamification** | Append-only `xp_ledger` with idempotency keys, derived levels, timezone-aware daily streaks, badges, daily/weekly goals, opt-in privacy-safe leaderboards | M5, M6, M7 | Repeated toggles/replays cannot farm XP; timezone/DST streak tests pass. |
| **M9 — Community & Messaging** | Public profiles, feed, text posts, comments/replies, reactions, follows, course discussions, bidirectional blocking, confidential reporting, moderation queue, in-app notifications. *(DM sub-gate implemented only after community security tests pass.)* | M2, M3 | Privacy, blocking, reporting, access controls & rate limits pass security tests. |
| **M10 — Certificates, Admin & Release** | Server-verified certificates & public minimal verification page, admin dashboard (users/capabilities/courses/moderation/orders/audit logs), WCAG 2.2 AA audit, responsive QA (`360–1920px`), backup/restore rehearsal, deployment & ops verification | M4–M9 | Full checklist green; lint, typecheck, unit, integration, security, E2E & build pass; costs/limitations disclosed. |

---

## 3. Open Decisions Required from Owner (from Spec Section 20)

| # | Decision | Options to Choose From | Recommended Starting Path |
|---|---|---|---|
| 1 | **Brand / Domain** | Keep `LUMIO` (rename folder later?) or align on `Lumino` | Verify domain/trademark availability before public SEO launch. |
| 2 | **Payment Provider** | Demo checkout (dev) / Razorpay (India, ~2% + GST live) / Stripe | Demo checkout labeled clearly for M4; pick live provider before commercial launch. |
| 3 | **Video Hosting** | YouTube Unlisted (free, branding) vs Cloudflare Stream / Mux (paid private HLS) | External URL adapter in M5 so dev works free and production can swap in Stream/Mux. |
| 4 | **Code Execution Runner** | Self-hosted Judge0 CE (GPLv3) / Self-hosted Piston (MIT) / Client-only Pyodide + HTML/CSS preview during local dev | HTML/CSS iframe + optional Pyodide in dev; Judge0 CE or Piston Linux host for authoritative Python/Java/JS grading. |
| 5 | **Direct Messaging Timing** | Include in M9 launch vs defer to M9b post-launch | Sequence **after** core community (posts/comments/blocks/reports) passes security tests. |
| 6 | **Course Review Eligibility** | Any enrolled learner vs ≥25% progress vs completed | Require active enrollment (and disclose progress badge if shown). |
| 7 | **Streak & XP Balancing** | Spec proposed values (20/30/40/200/100/500/25 XP) | Adopt proposed values in configurable constants; tune after user testing. |
| 8 | **Certificate Verification** | Minimal public verification URL (`/verify/[id]`) with display name, course, issuer, issue date | Approved in ADR-007 & `DATABASE_DESIGN.md`; zero email/private data leaked. |
| 9 | **Email Delivery** | In-app only in dev / Resend Free (3,000/mo, 100/day) | In-app first + optional Resend adapter for verification/recovery/key alerts. |
| 10 | **Hosting & Budget** | Vercel Hobby (non-commercial) / Netlify Free (300 credits/mo) / Cloudflare Free | Confirm personal/portfolio vs commercial intent before choosing production host. |

---

## 4. Concept C (*Playful & Gamified*) Production Implementation Plan

When Milestone 2 begins, we will implement Concept C cleanly in Next.js 16 + Tailwind CSS v4 + TypeScript strict:

1. **Design Tokens (`src/app/globals.css`):** Define `@theme` CSS variables matching the audited Concept C palette — Cream `#FFFBF5`, Surface `#FFFFFF`, Ink `#1E1B2E`, Muted `#56516D`, Coral `#FF6B4A` (**always paired with Ink `#1E1B2E` text → 5.96:1 AA**), Amber `#F59E0B` / `#FDE68A`, Deep Teal `#0F766E` (**white text → 5.47:1 AA**), Violet `#7C3AED` (focus rings & badges).
2. **Typography (`next/font/google`):** `Bricolage Grotesque` (display headings), `DM Sans` (body), `JetBrains Mono` (code editor/snippets) — zero layout shift, self-hosted by Next.js.
3. **Reusable UI Primitives (`src/components/ui/`):**
   - `LumioCard` — `2px solid #1E1B2E`, `16px` radius, `4px 4px 0 #1E1B2E` offset shadow (toning down to flat hairline inside long reading lessons & dense coding panels so content stays calm and mature).
   - `LumioButton` — tactile press transition (`translate(2px, 2px)`), disabled/loading states, `3px` violet `:focus-visible` ring, `prefers-reduced-motion` aware.
   - `XpBar`, `StreakCalendar`, `BadgeChip`, `FloatingPillNav` (responsive scrollable mobile pill bar + semantic `aria-current="page"`).
4. **Mature, Readable Guardrails:** Keep the energetic Concept C character on the Landing page, Quest Dashboard, Achievements, and Community feed, while using calmer white/cream surfaces and thinner borders inside the **Lesson Player** and **Coding Playground** so long study sessions stay comfortable.
5. **Real Integration Order:** M2 (Auth, Schema, RLS) → M3 (Catalog & Authoring) → M4 (Enrollment & Demo/Live Commerce) → M5 (Learning Engine) → M6 (Coding Playground + Sandbox) → M7 (Assessments) → M8 (XP Ledger, Streaks & Badges) → M9 (Community + DM sub-gate) → M10 (Certificates, Admin & Release QA).
