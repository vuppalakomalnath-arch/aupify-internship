# LUMIO --- Product & Technical Specification

**Project:** Task 6 --- Individual Learning Platform\
**Status:** Proposed specification for prerequisite audit, design
exploration and implementation planning.\
**Mandatory gate:** The main application must not be developed until the
user has reviewed and explicitly approved one of three visual design
concepts.

## 1. Product overview

### 1.1 Name and vision

**LUMIO** is a proposed brand name inspired by *lumen*, a word
associated with light. It represents clarity, knowledge, growth and
discovery.

**Proposed tagline:** Learn. Practice. Achieve. Connect.

The name and tagline are provisional. Check domain, trademark and
existing brand availability before public launch.

LUMIO is a complete individual learning platform combining: 1.
Structured online courses. 2. Hands-on practice, including an integrated
coding playground. 3. Quizzes, assignments and progress tracking. 4.
Gamification: XP, levels, streaks and badges. 5. A privacy-conscious
learner community.

The product should feel like one connected learning experience, not a
collection of unrelated demo pages.

### 1.2 Target audience

-   Individual students and independent learners.
-   Lifelong learners and people developing new skills.
-   Instructors who create and manage courses.
-   Platform administrators.

**Explicit exclusion:** Organization, school, college, corporate and
enterprise tenant management are out of scope. Do not build organization
workspaces, team memberships, enterprise reporting or organization
course assignments.

### 1.3 Product principles

-   Individual learner experience is the primary product.
-   Learner privacy is protected by default.
-   Learning progress and rewards are verified by the server.
-   Instructors can create, manage and publish courses.
-   Code execution must be safely isolated.
-   Free/open-source tools are preferred where practical, but real
    production costs and limitations must be disclosed.
-   Do not fake functionality: simulated payment or unavailable code
    execution must be clearly labeled.

## 2. Goals and non-goals

### Goals

-   Secure registration, login, email verification, recovery and profile
    management.
-   Free and paid course discovery, enrollment and access.
-   Course authoring for instructors.
-   Video, text, downloadable and interactive lessons.
-   Course, section, lesson and assessment progress.
-   Quizzes, assignments and coding challenges.
-   Integrated code editor and execution for Python, Java, JavaScript,
    HTML and CSS. HTML/CSS must work together with a live preview.
-   XP, levels, daily streaks, badges, goals and optional leaderboards.
-   Community posts, comments, reactions, follows and safe interaction.
-   Privacy controls, blocking, reporting and moderation.
-   Certificates, notifications and learning paths.
-   Admin controls, auditability, accessibility, testing and deployment.

### Non-goals for the initial task

-   Organization or enterprise LMS functionality.
-   AI tutor or paid AI APIs.
-   Live video classrooms.
-   Native mobile applications.
-   Microservices without a demonstrated need.
-   Public exposure of private learner records.
-   Running arbitrary learner code directly in the Next.js process or
    unrestricted host environment.

## 3. User types and permissions

A user may have more than one capability. Use permissions/capabilities
rather than forcing mutually exclusive account types.

### Learner

Can manage their account, discover courses, enroll/purchase, access
eligible lessons, save private notes/bookmarks, complete assessments and
coding challenges, view their own progress and achievements, participate
in the community, follow learners, and manage privacy, messaging,
blocking and reporting.

Cannot access another learner's private data, instructor/admin functions
without permission, unpublished content without authorization, or award
themselves XP or scores.

### Instructor

Can create and manage owned/assigned courses, sections, lessons, assets,
quizzes and assignments; set course metadata and pricing; preview and
publish; review permitted submissions; provide feedback; and view
permitted course analytics.

Cannot access unrelated instructors' private course data, unnecessary
learner private details, payment secrets or arbitrary XP controls.

### Platform administrator

Can manage users, capabilities, categories, course publication,
moderation, reports and platform configuration; review audit records;
and take documented moderation actions. Sensitive actions must be
authenticated, authorized and logged.

### Authorization rules

-   Enforce permissions server-side and with database RLS.
-   Never rely only on hiding frontend navigation.
-   Treat client-supplied user IDs, roles, prices, XP, scores and
    payment states as untrusted.
-   Test cross-user access denial for every private resource.

## 4. Functional requirements

### 4.1 Authentication and account management

-   Registration with email/password and email verification.
-   Login/logout, password reset and recovery.
-   Secure session handling and auth callbacks.
-   Profile setup, optional profile picture and account settings.
-   Privacy and notification settings.
-   Account deletion/deactivation with explicit retention and
    anonymization policy.
-   Rate limiting and protection against account enumeration.
-   Redirect allowlists and secure callback validation.

### 4.2 Public learner profile and privacy

A public community identity must be separate from private account data.

Public only when chosen by the user: - Display name. - Profile
picture. - Optional bio. - Optional interests/skills. - Optional public
achievements.

Private by default: - Email, phone, legal name if different from display
name. - Authentication identifiers and security data. - Course
enrollments and learning history. - Assessment answers and scores. -
Payments/orders. - Private notes and bookmarks. - Direct-message
content.

Never return private fields from public profile APIs. Enforce visibility
in server queries and RLS, not just the frontend. Validate image type,
size and ownership. Allow a public display name that need not match the
login identity.

### 4.3 Course discovery

-   Catalog with search by title, topic, skill and instructor.
-   Categories, tags and difficulty filters
    (beginner/intermediate/advanced).
-   Free/paid filters.
-   Sorting by relevance, newest and supported criteria.
-   Course details with overview, outcomes, prerequisites, duration,
    instructor, curriculum and preview lessons.
-   Reviews only from eligible learners; never fabricate ratings.
-   Pagination/progressive loading.
-   Only published and available courses appear publicly.

### 4.4 Course authoring

Course fields: - Title, slug, short/full description, cover image. -
Category, tags and difficulty. - Learning outcomes and prerequisites. -
Estimated duration and instructor/owner. - Price/currency if paid. -
Draft, review, published and archived status. - Created/updated
timestamps.

Content hierarchy:

Course → Sections/Modules → Lessons → Content blocks/assets and optional
quiz/practice activity.

Lesson types: - Video. - Rich text/article. - Downloadable resource. -
External reference. - Coding exercise. - Quiz. - Assignment.

Instructor capabilities: - Create, edit, reorder and delete draft
content. - Upload/link resources. - Preview as a learner. - Save drafts
and publish/unpublish with validation. - Prevent access to unpublished
material. - Preserve learner progress sensibly when course content
changes; use stable IDs and a documented versioning policy.

### 4.5 Learning experience

-   Course curriculum and section navigation.
-   Video player and captions/subtitles when available.
-   Text/article lessons and downloadable resources.
-   Previous/next navigation.
-   Mark complete and completion state.
-   Resume learning.
-   Lesson bookmarks and private notes.
-   Lesson- and course-level progress.
-   Keyboard-accessible controls.
-   Loading, error, empty and interrupted-network states.

Progress for authenticated learners must persist server-side. Do not
mark activities complete solely from an unverified client request.

### 4.6 Quizzes and assessments

Support: - Single-choice and multiple-select questions. - True/false. -
Short answer with instructor review. - Coding assessments with test
cases. - Optional timed quizzes. - Attempt limits and retake rules. -
Server-side automatic grading where objective. - Manual grading and
feedback. - Attempt history and learner result review.

Correct answers and hidden test cases must remain server-side. Enforce
attempts, grading and rewards on the server. Version assessments so
edits do not corrupt historical results.

### 4.7 Integrated coding playground --- required

Learners must write and execute code **inside LUMIO**, without being
redirected to an external IDE.

Initial languages: 1. Python. 2. Java. 3. JavaScript. 4. HTML. 5. CSS.

HTML and CSS must work together in a live preview. JavaScript may run in
the web preview using an appropriately sandboxed model.

Editor capabilities: - Syntax highlighting and language selection. -
Code editor, run, reset and submit. - Console/output panel. - Custom
input where supported. - Compilation/runtime errors. - Challenge
instructions and examples. - Visible and hidden test cases. - Pass/fail
summary. - Save draft code and submission history. - Full-screen and
responsive modes. - Accessible keyboard controls.

Challenge flow: 1. Open a course exercise or Practice Lab challenge. 2.
Read task and examples. 3. Load optional starter code. 4. Write code. 5.
Run permitted sample/custom input. 6. Submit for server-side evaluation.
7. Receive test results and feedback. 8. Save submission and award
progress/XP only after server verification.

#### Code execution security --- mandatory

Never execute arbitrary learner code inside the Next.js process,
unrestricted server shell, or a shared host without isolation.

Evaluate a dedicated isolated execution service/sandbox for: - Python,
Java and JavaScript versions. - HTML/CSS preview model. - Isolation and
escape resistance. - CPU, memory, wall-clock and output limits. -
Network and filesystem restrictions. - Concurrency, quotas and rate
limits. - Deployment requirements, recurring costs and service terms. -
Job cleanup and data retention.

Each execution requires a unique job ID, strict
resource/time/source/input/output limits, no application secrets, no
primary database credentials, restricted/no outbound network, cleanup,
rate limiting and server-side result verification.

If a safe runner is not available in the selected environment, clearly
mark execution unavailable there. Never simulate a successful run or
claim code executed when it did not.

### 4.8 Practice Lab

-   Coding challenges by language, topic and difficulty.
-   Quiz and topic exercises.
-   Challenge instructions and examples.
-   Submission history and saved drafts.
-   Solved/attempted status.
-   Progress by topic.
-   Daily/weekly practice challenges.
-   Verified activities connect to progress and gamification.

### 4.9 Gamification

Required: - XP points and levels. - Daily streaks. - Badges and
achievements. - Daily/weekly learning goals. - Optional leaderboards. -
Achievement history and progress visualizations. - Milestone
celebrations.

Proposed starting XP values (configurable; balance after testing):

  Activity                           Proposed XP
  -------------------------------- -------------
  Complete a lesson                           20
  Pass a lesson quiz                          30
  Complete a coding challenge                 40
  Complete a course                          200
  Maintain a 7-day streak                    100
  Maintain a 30-day streak                   500
  Complete a daily learning goal              25

These are proposals, not immutable rules.

**XP integrity** - Award only from server-verified events. - Maintain an
append-only XP ledger with source event, amount, timestamp and
idempotency key. - Deduplicate rewards; prevent replay. - Never accept
client-submitted XP amounts. - Define caps and eligibility. - Admin
corrections require audit trail. - Repeated lesson toggles or duplicate
submissions must not generate unlimited XP.

**Streak rules** Document what counts as a learning day, timezone/day
boundary, minimum activity, missed-day behavior, recovery rules and
deduplication. Test timezone and daylight-saving edge cases.

**Leaderboard privacy** - Opt-in and privacy-controlled. - Display name
and profile picture only when user permits. - Allow hiding from public
leaderboards. - Never expose email, private course history or account
identifiers.

### 4.10 Learner community

Required: - Community feed. - Create/edit/delete own posts. - Text posts
initially; add media only with safe upload controls. - Comments and
replies. - Reactions/likes. - Follow/unfollow learners. - Public learner
profiles. - Course-specific discussions. - Search/filter where useful. -
Notifications. - Report content/users. - Block/unblock users. - Admin
moderation queue.

Privacy and safety: - Reveal only chosen display name, profile picture
and optional public fields. - Never reveal email, phone, legal identity,
private learning history, payment data or notes. - Do not expose
complete course enrollment lists. - Course discussions must not expose
hidden enrollment data. - Blocking prevents supported contact and
interaction. - Reports must not reveal reporter identity to the reported
user. - Enforce visibility and blocking in server queries and RLS. -
Rate-limit posts, comments, reactions and follows. - Provide moderation
history and abuse controls.

### 4.11 Direct messaging

Include only with: - User-controlled permissions (everyone, followed
learners, nobody, or equivalent). - Message requests/first-contact
limits. - Blocking and reporting. - Rate limits and spam controls. -
Participant-only message access. - No public indexing. - Documented
deletion, retention and moderation handling.

If time/security constraints require sequencing, ship posts, comments,
follows, blocking and reporting first; implement direct messages in a
separately tested milestone.

### 4.12 Notifications

In-app notifications for replies, comments, reactions where enabled,
follows, messages, course announcements, feedback, assessment results,
reminders, streaks, certificates and achievements.

Provide read/unread state and preferences. Email delivery is optional
and requires a reliable provider; do not assume free sending is
unlimited.

### 4.13 Learning paths and recommendations

-   Curated learning paths made from ordered courses.
-   Prerequisites and recommended next steps.
-   Related courses.
-   Continue learning.
-   Transparent, deterministic recommendations initially; no paid AI API
    required.

### 4.14 Certificates

-   Issue when defined completion requirements are met.
-   Include chosen learner display name, course, issuer/instructor,
    issue date and unique verification ID.
-   Public verification reveals only certificate validation details.
-   Server-side eligibility checks.
-   Revocation/correction with audit history.

### 4.15 Commerce: free and paid courses

-   Course price/currency.
-   Free enrollment.
-   Paid checkout.
-   Orders, payment records and entitlement.
-   Payment state, receipt/order history.
-   Refund workflow where supported.
-   Immutable price snapshots.
-   Idempotent webhook processing.

Never trust browser-submitted prices. Calculate prices server-side.
Verify payment signatures/webhooks. Do not grant access from a client
success redirect alone. Never store raw card numbers/CVV. Use
hosted/tokenized checkout and keep secrets server-side.

A clearly labeled simulated checkout may be used for development. Before
real payments, evaluate provider availability, fees, settlement,
compliance and regional support. Do not claim real payments work until
verified end to end.

### 4.16 Administration and moderation

-   User and capability management.
-   Course/category management and publication review.
-   Community report queue.
-   Content removal and moderation actions.
-   Warnings, restrictions and suspensions.
-   Permitted order/payment visibility.
-   Audit logs and platform settings.

Log actor, action, target, reason and timestamp for sensitive actions.
Restrict admin operations server-side and at the database layer.

## 5. User journeys

### New learner

Visit → explore catalog → register/verify → set profile/privacy → choose
course → free enroll or purchase → dashboard → lesson → exercise/quiz →
verified progress and XP → resume later.

### Coding learner

Enroll → open coding lesson/challenge → read task → write code in LUMIO
→ run in isolated environment → review output → submit to tests →
receive results → save history → verified progress/XP.

### Instructor

Obtain instructor capability → create draft course → add
sections/lessons/assets → add quizzes/assignments/coding challenges →
preview → publish under platform rules → review permitted
progress/submissions → update content with version-aware behavior.

### Community learner

Choose display name/profile image → configure privacy → browse feed →
post/reply/react/follow → manage notifications → block/report unwanted
interaction.

## 6. Information architecture

Learner navigation: - Dashboard. - Explore Courses. - My Learning. -
Practice Lab. - Community. - Achievements. - Notifications. - My
Profile. - Settings.

Instructor workspace: - Overview. - My Courses. - Course Builder. -
Assessments. - Learner Progress. - Announcements.

Admin: - Overview. - Users and Roles. - Courses and Categories. -
Community Moderation. - Orders and Payments. - Reports. - Audit Logs. -
Settings.

Navigation must reflect permissions, but hiding a link is never a
substitute for server authorization.

## 7. Mandatory design exploration and approval gate

**This is a mandatory stage before main application implementation.**

### 7.1 Deliverable

Create **three distinct, small but working frontend prototypes**. These
are design explorations, not the production application.

Each prototype must represent: 1. Landing page. 2. Learner dashboard. 3.
Course details page. 4. Lesson-learning interface. 5. Coding playground.
6. Community feed. 7. Gamification/achievement components.

Each must have realistic sample content, working navigation,
representative local interactions, desktop and mobile responsive
layouts, consistent typography/colors/spacing/components and clear demo
labels. Do not connect real backend, payments or code execution in these
prototypes.

### 7.2 Three required visual directions

**Concept A --- Editorial & Minimal** - Calm, focused, typography-led. -
Generous whitespace and strong content hierarchy. - Restrained palette
and understated gamification. - Emphasis on reading, course quality and
focus.

**Concept B --- Modern & Dynamic** - Contemporary product interface. -
Clear navigation and information hierarchy. - Expressive but purposeful
accent colors and data visualization. - Strong coding workspace and
dashboard presentation.

**Concept C --- Playful & Gamified** - Expressive, friendly visual
language. - Prominent XP, streaks, levels and achievement feedback. -
Original illustrations or visual elements. - Energetic but readable, not
childish.

Do not merely recolor the same layout. Concepts must differ in layout,
typography, hierarchy, interaction patterns and component treatment.

### 7.3 Screenshots and comparison

For each concept: - Capture real screenshots from the running prototype,
not AI-generated mockups or fabricated images. - Show every required
representative screen. - Include desktop and at least one mobile
viewport. - Provide a design-system sheet: colors, typography, spacing,
radii, buttons, cards, navigation and states. - Explain strengths,
trade-offs, accessibility and implementation implications. - Provide
side-by-side comparison.

### 7.4 Approval gate

After presenting prototypes and comparison: - Stop. - Do not build the
production application. - Ask the user to choose A, B, C or a specific
combination. - Record approved refinements. - Proceed only after
explicit user approval.

Keep prototype work isolated from production code and avoid unnecessary
database/dependency decisions.

## 8. Technical architecture

### 8.1 Architecture style

Use a **modular monolith** initially. Organize code by domain with clear
boundaries. Do not introduce microservices without demonstrated need.

Domains: - Identity/profiles. - Course catalog and authoring. -
Enrollment/entitlements. - Learning content/progress. - Coding
practice/execution. - Assessments. - Gamification. -
Community/messaging. - Commerce. - Certificates. - Notifications. -
Administration/moderation.

### 8.2 Proposed stack

Verify current versions, compatibility, licensing and plan terms before
installation.

  Layer                   Proposed technology
  ----------------------- ------------------------------------------------------
  Framework               Next.js App Router
  UI                      React
  Language                TypeScript
  Styling                 Tailwind CSS
  Accessible components   Selected accessible component primitives
  Database                Supabase PostgreSQL
  Authentication          Supabase Auth
  Authorization           PostgreSQL RLS + server checks
  Storage                 Supabase Storage where suitable
  Realtime                Supabase Realtime where justified
  Client state            Zustand where needed
  Server data             TanStack Query where useful
  Validation              Zod
  Forms                   React Hook Form
  Unit/component tests    Vitest + React Testing Library
  E2E                     Playwright
  Version control         Git
  Hosting                 Suitable host after current terms/quotas are checked

Do not add every listed library automatically. Resolve package peer
dependencies, Node compatibility and framework support. Lock compatible
versions and run clean install, lint, typecheck and build.

### 8.3 Backend boundaries

-   Privileged operations run server-side.
-   Service-role keys and payment secrets remain server-only.
-   Validate requests with schemas.
-   Enforce authorization for every object/action.
-   Use transactions for atomic operations.
-   Use idempotency for payment events, enrollment grants, XP rewards
    and submissions.
-   Return only required client data.
-   Do not trust client roles, prices, completion, scores or payment
    status.

### 8.4 Storage and media

-   Store metadata and authorization in the database.
-   Use private storage for protected resources.
-   Use short-lived signed URLs where appropriate.
-   Validate MIME type, extension, size and ownership.
-   Do not serve untrusted executable uploads as application code.
-   Plan video delivery separately; large video may need a specialist
    provider and paid bandwidth.
-   Do not store large video binaries in PostgreSQL.

## 9. Initial data model inventory

This is a logical inventory, not a final migration. Refine
relationships, constraints, indexes, deletion rules and RLS before SQL
creation.

**Identity:** `profiles`, `user_capabilities`, `user_privacy_settings`,
`user_notification_preferences`.

**Courses:** `course_categories`, `courses`, `course_instructors`,
`course_sections`, `lessons`, `lesson_assets`, `course_prerequisites`,
`course_reviews`.

**Learning:** `enrollments`, `lesson_progress`, `lesson_bookmarks`,
`lesson_notes`, `learning_pathways`, `learning_path_courses`.

**Assessments:** `quizzes`, `quiz_questions`, `quiz_options`,
`quiz_attempts`, `quiz_answers`, `assignments`,
`assignment_submissions`, `submission_feedback`.

**Coding:** `coding_challenges`, `coding_test_cases`,
`coding_submissions`, `code_execution_jobs` (or external job
references), `saved_code_drafts`.

**Gamification:** `xp_ledger`, `streaks`, `badges`, `user_badges`,
`learning_goals`, `achievement_events`. Derive levels from XP where
practical rather than storing inconsistent totals.

**Community:** `community_posts`, `community_comments`,
`community_reactions`, `user_follows`, `user_blocks`, `content_reports`,
`course_discussions`.

**Messaging/notifications:** `conversations`, `conversation_members`,
`messages`, `message_requests` if used, `notifications`.

**Commerce/certificates:** `orders`, `order_items`, `payments`,
`refunds`, `course_entitlements`, `certificates`,
`certificate_verifications`.

**Operations:** `admin_audit_logs`, `moderation_actions`,
`webhook_events`, and an appropriate rate-limit mechanism.

### Data integrity rules

-   Use consistent primary/foreign-key types.
-   Add unique constraints for enrollment, reward idempotency, payment
    event IDs and deduplicated events.
-   Use composite constraints where child references must belong to the
    same parent.
-   Define deletion behavior deliberately; do not casually
    cascade-delete financial or audit records.
-   Use immutable order snapshots and certificate records where
    appropriate.
-   Store money as integer minor units (e.g. paise) with explicit
    currency.
-   Store timestamps in UTC; handle user timezone for display/streak
    logic.
-   Index foreign keys and common filters.
-   Use migrations for all schema changes.
-   Use fictional/sanitized test data.

## 10. Security, privacy and abuse prevention

### Database/API

-   Enable RLS on user-facing private/mutable tables.
-   Apply least-privilege grants.
-   Test `USING` and `WITH CHECK`.
-   Use parent-ownership checks for child records.
-   Prevent insecure direct object references.
-   Validate ownership on every server operation.
-   Keep privileged credentials out of client bundles.
-   Verify webhook signatures and idempotency.
-   Use secure session/cookie practices.

### Community

-   Blocking prevents supported contact and interaction.
-   Reporting is available for posts, comments and profiles.
-   Rate-limit posts, comments, follows, reactions and messages.
-   Add spam/abuse controls and moderation history.
-   Do not expose private user data.
-   Define removal and appeal policies.

### Code execution

Follow Section 4.7 security requirements. Treat arbitrary code execution
as a high-risk subsystem requiring isolated infrastructure and dedicated
security testing.

### Payments

Never store card details. Verify provider webhooks, reconcile payment
state, grant entitlements only after verification, use idempotency and
immutable references, and never trust a frontend success redirect.

### Account deletion and retention

Define deletion/anonymization/retention behavior for profiles, posts,
messages, learning records, orders, payment records, certificates and
audit logs. Retain records where legally or operationally required and
document the policy.

## 11. UX, accessibility and responsive requirements

-   Responsive from small mobile screens to desktop.
-   Keyboard navigation and visible focus states.
-   Semantic HTML and accessible names.
-   Sufficient contrast and labeled forms.
-   Captions/subtitles support where available.
-   Reduced-motion support.
-   Screen-reader-friendly progress/status announcements.
-   Accessible editor controls and fallback instructions.
-   Clear loading, empty, error, success and disabled states.
-   Avoid distracting or excessive gamification animation.
-   Provide a usable fallback if visual enhancements fail.
-   Target WCAG 2.2 AA where practical; test automated and manually.

## 12. Performance and reliability

-   Lazy-load heavy editor/playground dependencies.
-   Never ship execution engines to the browser.
-   Optimize responsive images.
-   Paginate catalogs and feeds.
-   Avoid N+1 queries and inspect slow queries.
-   Cache only safe data; keep private responses out of shared caches.
-   Invalidate caches when published course content changes.
-   Handle network interruption and retry.
-   Use error boundaries and structured logs.
-   Monitor database, storage, execution queue and payment webhooks.
-   Define backup and restore procedures before production.

Do not promise performance targets without measuring. Establish budgets
after implementation and test on realistic devices/networks.

## 13. SEO and public discovery

Public published course pages should have unique titles/descriptions,
canonical URLs, Open Graph metadata, sitemap/robots configuration,
accurate structured data and stable slugs.

Private dashboards, accounts, learner records, messages and protected
course content must not be indexed or exposed through metadata, sitemap
or public APIs.

## 14. Testing strategy

### Unit tests

-   XP rules/idempotency.
-   Streak calculations/timezones.
-   Course completion.
-   Quiz grading.
-   Enrollment entitlements.
-   Price calculation.
-   Permission helpers.
-   Validation.

### Integration tests

-   Registration/profile creation.
-   Enrollment/access control.
-   Lesson progress persistence.
-   Course publishing.
-   Quiz submission/grading.
-   Coding execution job lifecycle.
-   XP ledger.
-   Posts/comments/reactions.
-   Blocking/reporting.
-   Payment webhook/entitlement.
-   Certificate issuance/verification.

### Security tests

-   Cross-user data access.
-   Learner attempting instructor/admin actions.
-   Instructor accessing another instructor's private data.
-   Unpublished lesson access.
-   Hidden answer/test-case leakage.
-   Forged XP/completion/score.
-   Duplicate webhook/submission replay.
-   Unauthorized message access.
-   Block bypass.
-   Public profile leakage.
-   Upload validation bypass.
-   Sandbox escape/resource exhaustion tests appropriate to chosen
    runner.

### E2E tests

-   Registration to course completion.
-   Paid course purchase through verified test webhook.
-   Instructor course creation to publication.
-   Coding challenge execution/submission.
-   Community post/reply/report/block.
-   Mobile responsive navigation and learning.

Run tests in controlled environments. Distinguish implemented, executed,
passed, failed and skipped. Never claim a test passed unless it ran.

## 15. Deployment and cost strategy

Prefer free/open-source services where practical, but verify current
plans, quotas, terms and commercial restrictions at implementation time.

Evaluate frontend hosting, database/auth, file/video delivery, email,
code execution, payments, monitoring, backups and recovery.

Constraints: - Free tiers may pause, impose quotas or restrict
commercial use. - Serverless local filesystems are not durable. - Local
JSON is not production persistence. - Do not use a free host as an
unrestricted code execution environment without verifying terms and
isolation. - Never commit secrets or `.env`. - Include `.env.example`
with placeholders. - Separate local, test and production
configuration. - Document paid dependencies and alternatives.

For assessment/demo mode, a clearly labeled simulated checkout is
acceptable. Do not represent it as real payment processing.

## 16. Development milestones and gates

### Milestone 0 --- Prerequisite audit

Deliver repository/machine audit, dependency compatibility, architecture
decisions, threat model, proposed data model, free-tier feasibility,
code sandbox evaluation, asset/license strategy, risks and open
decisions.

No application code or migrations before foundation approval.

### Milestone 1 --- Design exploration

Build the three working prototypes, screenshots and comparison from
Section 7.

**STOP:** wait for the user's explicit design selection.

### Milestone 2 --- Platform foundation

Project structure, conventions, migrations, authentication,
profiles/privacy, permissions/RLS, tests, errors and environment
configuration.

Acceptance: authentication works; cross-user access tests pass; clean
install, lint, typecheck and build pass.

### Milestone 3 --- Catalog and authoring

Catalog, course details, instructor workspace, builder, sections,
lessons, assets, draft/preview/publish.

Acceptance: instructor can create/publish; learners only discover
eligible published content.

### Milestone 4 --- Enrollment and commerce

Free enrollment, paid integration or clearly labeled demo mode, orders,
payment states and entitlements.

Acceptance: unverified client claims cannot grant access; duplicate
webhooks are safe.

### Milestone 5 --- Learning engine

Video/text/resources, navigation, progress, bookmarks, notes and resume.

Acceptance: progress persists across sessions and cannot be forged by
arbitrary client updates.

### Milestone 6 --- Coding playground and Practice Lab

Editor, languages, isolated execution, challenges, test cases, drafts
and history.

Acceptance: execution only in approved isolated environment;
limits/security tests pass. Never fake execution.

### Milestone 7 --- Assessments

Quizzes, attempts, grading, assignments, submissions and feedback.

Acceptance: answer keys remain server-side; attempts and grading are
enforced.

### Milestone 8 --- Gamification

XP ledger, levels, streaks, badges, goals and optional leaderboard.

Acceptance: rewards are idempotent, verified and privacy-controlled.

### Milestone 9 --- Community and messaging

Public profiles, feed, posts, comments, reactions, follows, discussions,
blocking, reporting, moderation, notifications and separately reviewed
direct messaging.

Acceptance: privacy, blocking, reporting, access controls and rate
limits work.

### Milestone 10 --- Certificates, admin and release readiness

Certificates, verification, admin/moderation, audit logs, SEO,
accessibility, performance, backup/restore rehearsal, deployment and
operations documentation.

Acceptance: release checklist complete, critical tests pass and
limitations documented.

## 17. Required documentation

Maintain: - `README.md` --- setup, scripts and overview. - `spec.md` ---
reviewed product specification. - `docs/ARCHITECTURE.md` --- boundaries
and data flow. - `docs/DATABASE_DESIGN.md` --- schema, relationships and
deletion policy. - `docs/SECURITY.md` --- threat model, RLS and security
decisions. - `docs/EXECUTION_SANDBOX.md` --- runner architecture and
limits. - `docs/DEPLOYMENT.md` --- environment and deployment. -
`docs/TESTING.md` --- test strategy and actual results. -
`docs/DECISIONS.md` --- architecture decision records. -
`docs/ASSET_LICENSES.md` --- asset provenance and licenses.

## 18. Assets and content licensing

-   Prefer original UI assets, CSS illustrations, SVGs and properly
    licensed media.
-   Do not copy commercial course content, brand assets or copyrighted
    learning materials.
-   Record third-party asset source and license.
-   Use fictional learner data in development and screenshots.
-   Use licensed fonts and icon libraries.
-   Provide image fallbacks and meaningful alt text.
-   Define content safety/moderation rules for user uploads.

## 19. Antigravity instructions

1.  Read the entire specification before proposing implementation.
2.  Inspect the actual repository/environment; do not assume files or
    dependencies exist.
3.  Identify conflicts, missing requirements, risky assumptions and
    current service limitations.
4.  Do not silently remove or reinterpret requirements.
5.  Do not invent successful tests, installed dependencies, screenshots,
    service availability or working integrations.
6.  Do not start main application implementation before the three design
    prototypes are reviewed and one is explicitly approved.
7.  Do not integrate real payments or execute arbitrary code before
    security/provider choices are approved.
8.  Do not introduce organization/enterprise functionality.
9.  Prefer a modular monolith; avoid unnecessary complexity.
10. Keep work isolated in the designated project directory; do not
    modify unrelated projects or parent repositories.
11. Use migrations and tests for database changes.
12. Keep secrets out of source control.
13. Report exact files created/changed and commands actually executed.
14. Clearly list blockers, decisions needed and risks.
15. Stop at every approval gate and wait for explicit authorization.

### First Antigravity task

The first task is prerequisite audit and design-exploration planning,
not full application development.

Inspect repository/machine, assess stack compatibility, evaluate safe
code execution for Python/Java/JavaScript and HTML/CSS preview, assess
free-tier constraints and realistic costs, propose database/RLS design,
identify privacy/community/payment risks, and propose isolated prototype
structure.

Do not install dependencies, create production migrations, deploy
services or write the main application unless explicitly approved.

After prerequisite planning is approved, create the three working visual
prototypes and capture real screenshots. After presenting the
comparison, stop and wait for the user's design choice.

## 20. Open decisions for planning

Research options and present trade-offs; do not invent final answers: 1.
Brand/domain availability. 2. Payment provider and supported
currencies/regions. 3. Video hosting and delivery. 4. Safe code
execution service and language versions. 5. Direct messaging in first
release or later. 6. Course review eligibility and moderation policy. 7.
Streak rules and XP balancing. 8. Certificate design and verification.
9. Email and notification delivery. 10. Hosting, backups, monitoring and
operating budget.

## 21. Definition of done

LUMIO is not complete merely because pages render. Release requires: -
Core learner and instructor journeys work end to end. - Authentication,
authorization and privacy are tested. - Courses, lessons, enrollments
and progress persist correctly. - Paid access depends on verified
payment state. - Code execution is isolated or clearly unavailable;
never simulated as real. - Assessments are securely graded. - XP/streaks
cannot be trivially manipulated. - Community privacy, blocking,
reporting and moderation work. - Responsive and accessibility checks are
complete. - Tests, lint, typecheck and production build pass. -
Deployment, environment, backups and recovery are documented. -
Limitations and service costs are disclosed.

**Mandatory final gate:** The user must approve one of the three visual
design directions before production UI implementation begins.
