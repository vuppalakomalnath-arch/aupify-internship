# LUMIO (Task 6 — Individual Learning Platform)

> *Learn. Practice. Achieve. Connect.*

**Current Status:** **Milestone 1 Approved — Brand `LUMIO` & Concept C (*Playful & Gamified*) Selected.**
Design prototypes live in [`design-prototypes/`](./design-prototypes/index.html) (isolated HTML/CSS/JS; WCAG 2.2 AA contrast & reduced-motion audited). No production Next.js app code or SQL migrations have been created yet — ready to begin **Milestone 2** on your go-ahead.

## Scope
Individual learning platform only (**no** organization, school, college, corporate, or enterprise tenant management):
1. Structured online courses & instructor authoring
2. Integrated coding playground (Python, Java, JavaScript, HTML/CSS live preview) with isolated execution rules
3. Quizzes, assignments & server-verified progress tracking
4. Gamification (append-only XP ledger, derived levels, streaks, badges, opt-in leaderboards)
5. Privacy-conscious learner community (posts, comments, reactions, follows, blocking, reporting, moderation; DMs sequenced)

## Planning & Technical Documentation
- [`spec (1).md`](./spec%20(1).md) — Product & Technical Specification
- [`docs/PREREQUISITE_AUDIT.md`](./docs/PREREQUISITE_AUDIT.md) — Machine/repo audit, dependency pins, free-tier limits, risks & blockers
- [`docs/IMPLEMENTATION_PLAN.md`](./docs/IMPLEMENTATION_PLAN.md) — Milestones 0–10, Mermaid workflow, acceptance criteria & open decisions
- [`docs/ARCHITECTURE.md`](./docs/ARCHITECTURE.md) — Modular monolith diagram, domain boundaries & caching/error rules
- [`docs/DATABASE_DESIGN.md`](./docs/DATABASE_DESIGN.md) — Refined schema across all 10 domains, composite FKs, RLS & retention policy
- [`docs/SECURITY.md`](./docs/SECURITY.md) — Threat model, RLS standards, account deletion & DM sub-gate
- [`docs/EXECUTION_SANDBOX.md`](./docs/EXECUTION_SANDBOX.md) — Isolated runner architecture (Judge0 CE / Piston / Pyodide / sandboxed iframe)
- [`docs/DEPLOYMENT.md`](./docs/DEPLOYMENT.md) — `.env.example` template, hosting costs & backup/recovery plan
- [`docs/TESTING.md`](./docs/TESTING.md) — Unit, integration, security & E2E test matrix (currently `NOT IMPLEMENTED` / `NOT EXECUTED`)
- [`docs/DECISIONS.md`](./docs/DECISIONS.md) — Architecture Decision Records (ADR-001 to ADR-010)
- [`docs/ASSET_LICENSES.md`](./docs/ASSET_LICENSES.md) — Asset provenance & license registry

## Quick Notes
- Initialize an isolated Git repo inside `Lumino/` (`git init`) before committing (parent profile has a `.git` folder).
- Never commit `.env` or secret keys.
