# LUMIO — Prerequisite Audit (Milestone 0)

**Project:** Task 6 — Individual Learning Platform (`LUMIO`)
**Folder:** `c:\Users\sv computers\Desktop\auspify\Lumino`
**Spec reference:** [`spec (1).md`](../spec%20(1).md)
**Audit status:** Completed (Audit & Planning Phase only — no dependencies installed, no production migrations created, no application code written)
**Date:** 2026-12-19

> **Brand confirmed:** **LUMIO** (confirmed by owner on 2026-12-19; tagline: *Learn. Practice. Achieve. Connect.*). Folder remains `Lumino/`. Domain/trademark availability should still be checked before public launch.

---

## 1. Repository & Local Machine Audit

Audited directly from the local environment during this workspace session:

| Check | Finding | Impact on LUMIO |
|---|---|---|
| **Workspace path** | `c:\Users\sv computers\Desktop\auspify\Lumino` | Currently contains only `.gitignore`, `README.md`, and `spec (1).md` (38,566 bytes, 978 lines). |
| **Git isolation warning** | `C:\Users\sv computers\.git` exists at the user profile root | **Critical:** Run `git init` inside `Lumino/` before making any commits so LUMIO stays isolated from parent repos and sibling projects. |
| **OS / Architecture** | Windows 11 Home Single Language (10.0.26300), 64-bit | Compatible with Node/Next.js/Playwright; Docker Desktop requires WSL2 Linux backend. |
| **CPU / RAM** | AMD Ryzen 5 4600H (6 cores / 12 threads), 15.42 GB RAM | Sufficient for Next.js + Playwright + lightweight containers; tight if running Judge0 + Supabase simultaneously locally. |
| **GPUs** | NVIDIA GTX 1650 (4095 MB) + AMD Radeon (512 MB) | More than enough for browser previews and automated screenshots. |
| **Disk free space** | `C:` **~28.88 GB free**, `D:` 110.78 GB free, `E:` 124.42 GB free | **Constraint:** `C:` is tight for Docker images (`supabase` + `judge0` + language toolchains). Prefer hosted free-tier Supabase or relocate Docker data to `D:`/`E:` if local containers are enabled. |
| **Node.js / npm** | Node `v24.20.0`, npm `11.19.0` | Compatible with Next.js 16.5.3 and React 19.3.1. Set `"type": "module"` in `package.json`. |
| **Git / Python** | Git `2.55.0.windows.5`, Python `3.15.2` | Available for tooling and local static prototype servers (`python -m http.server`). |
| **Docker** | Docker `29.8.0` installed (**daemon currently stopped**) | Local Supabase and local Judge0/Piston cannot run until Docker Desktop is started and approved. |
| **Supabase CLI** | `2.117.0` | Available for local migration linting and linking when approved. |
| **Browsers** | Chrome `159.0.8154.107`, Edge `159.0.4402.55` | Available for desktop/mobile viewport QA and Playwright E2E. |
| **Secrets scan** | `0` `.env`, `.key`, or `.pem` files in `Lumino/` | Clean starting state. |

---

## 2. Verified Dependency Compatibility Matrix

Versions verified against the npm registry (`npm view`) during this session. No packages have been installed in `Lumino/`.

| Package | Pinned Version | Role | Compatibility Notes |
|---|---|---|---|
| `next` | `16.5.3` | App Router framework | Supports Node 24; use `"type": "module"` for Turbopack scripts. |
| `react` / `react-dom` | `19.3.1` | UI runtime | Aligned with Next.js 16.5.3. |
| `typescript` | `5.9.3` | Type checking (strict) | **Do not install TS 7.x** — `eslint-config-next@16.5.3` requires `<6.1.0`. |
| `eslint` | `9.39.5` | Linting | Pin ESLint 9 alongside `eslint-config-next@16.5.3` (avoid ESLint 10.x mismatch). |
| `tailwindcss` / `@tailwindcss/postcss` | `4.3.5` | Styling | CSS-first config (`@import "tailwindcss";`). |
| `lucide-react` | `1.94.0` | Icons | ISC license; tree-shakeable SVG icons. |
| `zustand` | `5.1.0` | Client UI state | Lightweight store for playground drafts, filters, layout state. |
| `zod` | `4.6.7` | Schema validation | Shared client/server validation contracts. |
| `react-hook-form` / `@hookform/resolvers` | `7.94.0` / `7.0.22` | Forms | Optional — adopt only on complex authoring/settings forms. |
| `@tanstack/react-query` | `5.108.9` | Server state | Optional — adopt only where client refetch/optimistic UI adds value. |
| `@supabase/supabase-js` | `2.120.1` | Supabase client | Auth, PostgREST, Storage, Realtime. |
| `@supabase/ssr` | `0.12.7` | SSR cookie auth | App Router session refresh & middleware. |
| `vitest` | `5.1.2` | Unit/integration tests | Fast ESM test runner. |
| `@testing-library/react` / `jest-dom` | `16.3.3` / `8.0.0` | Component tests | With `jsdom@31.3.0`. |
| `@playwright/test` | `1.66.1` | E2E tests | Uses installed Chrome/Chromium. |
| `prettier` | `3.10.3` | Formatting | Consistent formatting rules. |
| `tsx` | `4.23.16` | TS scripts | Seed validation and utility scripts. |

**Deferred until Milestone 6 (Coding Playground) / Milestone 1 approval:**
- Code editor component (e.g., CodeMirror 6 vs Monaco Editor) — choose after Milestone 1 design approval; lazy-load only on `/playground` and coding lessons.
- Isolated execution runner — see Section 4 below and [`EXECUTION_SANDBOX.md`](./EXECUTION_SANDBOX.md).

---

## 3. Free-Tier Hosting, Database, Email & Video Feasibility

| Layer | Candidate | Free-Tier Limits & Terms | Commercial Use | Credit Card? | Local Alternative | Risks & Limitations |
|---|---|---|---|---|---|---|
| **Frontend Hosting** | Vercel Hobby | \$0; generous hobby quotas | **No** (personal/non-commercial only) | No | `next start` | Must upgrade or pick another host if monetized. |
| **Frontend Hosting** | Netlify Free | \$0; 300 credits/month hard cap | Allowed | No | `next start` | Hard stop when monthly credits exhaust. |
| **Frontend Hosting** | Cloudflare Pages / Workers Free | \$0; unlimited static bandwidth, 100k Worker req/day | Allowed | No | `next start` | Next.js adapter compatibility must be verified before deploy. |
| **DB / Auth / Storage** | Supabase Free | \$0; 500 MB DB, 50k MAU, 1 GB storage, 5 GB egress, **auto-pauses after 7 days inactivity**, PG 17 default | Allowed | No | Local Supabase CLI (Docker) or local isolated dev adapter | Inactivity pause; storage/egress too small for hosted video libraries. |
| **Email** | Resend Free | \$0; **3,000 emails/mo, 100 emails/day** (resets UTC midnight), 3 custom domains, 30-day retention | Allowed | No | In-app notifications + dev mail logger | Hard daily cap of 100 emails; `To/CC/BCC` count individually. |
| **Video Hosting** | YouTube Unlisted / Vimeo / Cloudflare Stream / Mux | Free on YouTube (no SLA, ads/branding, no private signed URLs); paid for private DRM/HLS streaming (Cloudflare Stream/Mux) | Varies | YouTube: No; Stream/Mux: Yes | Local static short MP4 samples in dev only (never committed large binaries) | **Do not store large video binaries in PostgreSQL or Supabase Free Storage (1 GB cap).** |
| **Payments** | Demo checkout (dev) vs Razorpay (India) / Stripe | Razorpay/Stripe charge transaction fees (~2%+) on live payments; test mode is \$0 | Allowed with KYC | Live merchant onboarding requires KYC/bank account | Clearly labeled simulated checkout in dev | Real payments cannot be enabled until merchant account, webhooks, and refund policy are approved. |

*Official sources verified:*
- Judge0 CE: <https://github.com/judge0/judge0> (GPLv3)
- Piston: <https://github.com/engineer-man/piston> (MIT)
- Pyodide: <https://pyodide.org/> (MPL-2.0)
- Resend pricing: <https://resend.com/pricing>

---

## 4. Code Execution Sandbox Feasibility Summary

Full threat model and runner comparison live in [`EXECUTION_SANDBOX.md`](./EXECUTION_SANDBOX.md). Key findings:

1. **HTML / CSS / sandboxed JS preview:** Safe in-browser using a strictly sandboxed `<iframe sandbox="allow-scripts">` (never `allow-same-origin` together with `allow-scripts`), strict CSP (`default-src 'none'`), no parent cookies/storage access, and `postMessage` origin/schema validation.
2. **Python (browser option):** **Pyodide** (CPython in WebAssembly, MPL-2.0) runs client-side inside a Web Worker with zero server cost. Limitations: no raw TCP sockets, no true OS threading/multiprocessing, stubbed OS modules (`fcntl`, `curses`, `tkinter`), large initial download, and **cannot be trusted alone for hidden-test grading or XP awards**.
3. **Java, Python, JavaScript (authoritative server-side grading):**
   - **Piston** (MIT): Self-hostable via Docker with `isolate` sandboxing. **Important:** The official public instance (`emkc.org`) is **whitelist-only for non-commercial educational projects** (returns `401 Unauthorized` otherwise).
   - **Judge0 CE** (GPLv3): Self-hostable via Docker Compose (`server`, `workers`, `db`, `redis`). Uses `isolate` (Linux kernel namespaces/cgroups; historically requires cgroups v1 or compatible host config) with configurable `MAX_CPU_TIME_LIMIT`, `MAX_MEMORY_LIMIT`, `max_processes_and_or_threads`, and rate limits.
   - **Security rule for LUMIO:** Never run learner code inside Next.js, serverless API functions, or unrestricted host shells. Until a self-hosted Judge0/Piston worker or approved external sandbox is running and security-tested, **server-side execution for Python/Java/JS must show an honest "Execution runner unavailable in this environment" state** and never simulate a passing run.

---

## 5. Key Risks & Blockers

| ID | Risk / Blocker | Severity | Mitigation |
|---|---|---|---|
| **R-01** | No approved visual design direction yet | **Resolved** | Owner approved **Concept C (Playful & Gamified)** and brand name **LUMIO**. WCAG 2.2 AA contrast & reduced-motion guardrails applied. |
| **R-02** | `C:` drive has ~28.88 GB free; Docker daemon is stopped | **High** | Use hosted Supabase Free or relocate Docker images to `D:`/`E:` before running local Supabase/Judge0. |
| **R-03** | Public Piston API is whitelist-only (`401`) | **High** | Plan self-hosted Judge0 CE or Piston worker on a dedicated Linux host for server-side Python/Java/JS grading; clearly label unavailable in local dev without runner. |
| **R-04** | Hidden test cases & XP spoofing if client-side grading is trusted | **Critical** | Client-side Pyodide/iframe is for interactive *Run* exploration only; *Submit* for progress/XP MUST execute server-side in the isolated runner. |
| **R-05** | Direct messaging & community moderation scope/safety | **High** | Sequence public posts/comments/reactions/follows/blocking/reporting first; isolate DMs behind a separately tested Milestone 9 sub-gate. |
| **R-06** | Video storage exceeds Supabase Free 1 GB / 5 GB egress | **High** | Keep videos out of PostgreSQL/Supabase Free; decide between YouTube Unlisted (free) vs Cloudflare Stream/Mux (paid) before Milestone 5. |
| **R-07** | Parent Git repo at `C:\Users\sv computers\.git` | **Medium** | Initialize an isolated `.git` inside `Lumino/` before committing. |
| **R-08** | Brand/domain availability (`LUMIO` vs `Lumino` folder) | **Low** | Confirm final brand name and domain before public SEO launch. |

---

## 6. Asset & License Strategy

Detailed tracking is maintained in [`ASSET_LICENSES.md`](./ASSET_LICENSES.md):
- Zero copyrighted course materials, commercial logos, or scraped images.
- Prefer original CSS/SVG illustrations, Lucide icons (ISC), and Google Fonts (OFL) during design exploration.
- Use fictional learner personas and sample courses in prototypes, dev seeds, and screenshots.
- Track provenance and license of every third-party image, font, icon, and library before shipping.

---

## 7. Scope Compliance Check

- **Individual learning platform ONLY:** Zero organization, school, college, corporate, or enterprise tenant tables, routes, or features are planned.
- **No paid AI APIs:** Learning paths and recommendations use deterministic local rules.
- **No fabricated reviews, ratings, payments, or code runs:** Every placeholder or unavailable service must be explicitly labeled.
