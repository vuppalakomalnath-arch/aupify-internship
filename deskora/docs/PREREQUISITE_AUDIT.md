# DESKORA — Prerequisite Audit (`docs/PREREQUISITE_AUDIT.md`)

- **Audit date:** 2026-12-19
- **Workspace path:** `c:\Users\sv computers\Desktop\auspify\deskora` (renamed from empty `task5/` folder; aligned to brand `DESKORA`)
- **Specification:** [`spec.md`](../spec.md)
- **Status:** Audit & planning only — **no dependencies installed, no application code created, no migrations run**.

> [!NOTE]
> **Owner Decisions Recorded (2026-12-19):** Folder renamed to `deskora/` (brand `DESKORA`), primary accent **Muted Forest Green (`#2F5241`)**, **dual-mode persistence** (`local` + committed `supabase/`), **Vercel Hobby** (personal/assessment demo), and **original procedural 3D renders + editorial SVGs** for imagery.

---

## 1. Environment Audit (Real Machine Findings)

Inspected locally via read-only PowerShell queries on 2026-12-19. No secret values were read or printed.

### Hardware & OS
| Property | Value | Assessment |
| --- | --- | --- |
| OS | Microsoft Windows 11 Home Single Language (10.0.26300), 64-bit | Supported for Node.js, Next.js, Docker Desktop (WSL 2), Chrome/Edge |
| CPU | AMD Ryzen 5 4600H (6 cores / 12 logical processors) | Good for local builds, Vitest, Playwright, and local Supabase |
| RAM | 15.42 GB | Sufficient for Next.js + browser + local Supabase (8 GB+ recommended by Supabase) |
| Discrete GPU | NVIDIA GeForce GTX 1650 (4095 MB VRAM, driver 32.0.15.6607) | Strong WebGL2 support for desktop 3D development |
| Integrated GPU | AMD Radeon(TM) Graphics (512 MB VRAM, driver 31.0.12014.6) | Useful for verifying mid/low-tier WebGL behavior |
| Disk `C:` | 169.29 GB used / **28.88 GB free** | **Constraint:** Tight for Docker image caches + Playwright browsers + `node_modules` |
| Disk `D:` | 39.87 GB used / 110.78 GB free | Available if owner wants Docker/WSL data relocated |
| Disk `E:` | 2.53 GB used / 124.42 GB free | Available secondary storage |

### Installed Toolchain
| Tool | Status | Path / Version | Notes |
| --- | --- | --- | --- |
| Node.js | Available | `v24.20.0` (`C:\Program Files\nodejs\node.exe`) | Exceeds Next.js 16 (`>=20.9.0`) & Playwright (`>=20`) requirements |
| npm / npx | Available | `11.19.0` | Primary package manager (`pnpm`, `yarn`, `bun` not installed) |
| Git | Available | `2.55.0.windows.5` | Ready for local repo initialization |
| Docker | Installed (**daemon stopped**) | `29.8.0`, build `88096ef` | `dockerDesktopLinuxEngine` pipe not running during audit |
| Supabase CLI | Available | `2.117.0` (global npm) | Ready for local migrations/types once Docker daemon is started |
| Blender | **NOT FOUND** | — | Procedural Three.js geometry is the primary asset strategy |
| Python | Available | `3.15.2` (`py` launcher not found) | Not required for core app |
| Google Chrome | Available | `159.0.8154.107` | Supports WebGL2 and Playwright/DevTools checks |
| Microsoft Edge | Available | `159.0.4402.55` | Secondary browser verification |

### Repository & Environment Variables Check
- **Folder contents prior to audit:** `task5/` was completely empty (now renamed to `deskora/` containing `spec.md`). Sibling folders (`landing page`, `portfolio`, `quizify`, `weather`, `task6`, `Ausify-Internship-Tasks`) were left untouched.
- **Git repository warning:** `git -C "...\deskora" status` resolved upward to an uninitialized/empty `.git` repo in the user's home directory (`C:\Users\sv computers`). **Mitigation:** Post-approval setup **must** run `git init` inside `deskora/` to create an isolated project repository and never commit from the home directory.
- **Relevant env var names present:** `ANTIGRAVITY_AGENTAPI_EXE`, `ANTIGRAVITY_GEMINI_DIR`, `GIT_EDITOR`, `GIT_PAGER`. No Supabase, Vercel, DB, payment, or AI API keys are present in the shell environment (expected).

---

## 2. Package Compatibility Audit (Verified via `npm view`)

All versions and licenses below were read directly from the npm registry via read-only `npm view` calls on 2026-12-19.

### Pinned Compatible Stack (Avoids Breaking `latest` Upgrades)
| Package | Registry Latest | **Recommended Pin** | License | Key Compatibility Verification |
| --- | --- | --- | --- | --- |
| `next` | `16.5.3` | `16.5.3` | MIT | `engines.node >=20.9.0`; peer `react ^18.2 \|\| ^19.0` |
| `react` / `react-dom` | `19.3.1` | `19.3.1` | MIT | Satisfies R3F v9 (`>=19 <19.4`) and Drei v10 (`^19`) |
| `typescript` | `7.1.2` | **`5.9.3`** | Apache-2.0 | **CRITICAL:** `eslint-config-next@16.5.3` requires `typescript >=4.8.4 <6.1.0`; do NOT install TS 7.x |
| `tailwindcss` / `@tailwindcss/postcss` | `4.3.5` | `4.3.5` | MIT | Single primary styling system (see rationale below) |
| `lucide-react` | `1.94.0` | `1.94.0` | ISC | Clean SVG icons, tree-shakeable, React 19 compatible |
| `three` | `0.187.0` | `0.187.0` | MIT | Satisfies R3F (`>=0.156`) & Drei (`>=0.159`); add to `transpilePackages` |
| `@types/three` | `0.187.0` | `0.187.0` | MIT | Matched 1:1 with `three` |
| `@react-three/fiber` | `9.8.2` | `9.8.2` | MIT | Official React 19 release (`react >=19 <19.4`) |
| `@react-three/drei` | `10.7.9` | `10.7.9` | MIT | Official R3F v9 release (`@react-three/fiber ^9.0.0`) |
| `zustand` | `5.1.0` | `5.1.0` | MIT | Peer `react >=18.0.0`; powers 3D studio state + undo/redo |
| `zod` | `4.6.7` | `4.6.7` | MIT | Runtime validation for profiles, cart, checkout, API, workspace JSON |
| `react-hook-form` | `7.94.0` | `7.94.0` | MIT | Accessible form state for Discover & demo Checkout |
| `@hookform/resolvers` | `7.0.22` | `7.0.22` | MIT | Verified peer `zod: ^3.25.0 \|\| ^4.0.0` & `react-hook-form: ^7.55.0` |
| `@tanstack/react-query` | `5.108.9` | `5.108.9` | MIT | Optional (use only if needed for client mutations/cache; Server Components handle initial reads) |
| `@supabase/supabase-js` | `2.120.1` | `2.120.1` | MIT | DB/Auth client when Supabase mode is active |
| `@supabase/ssr` | `0.12.7` | `0.12.7` | MIT | Cookie-based SSR Auth helpers for Next.js App Router |
| `vitest` | `5.1.2` | `5.1.2` | MIT | Peer `@types/node: ^22.0.0 \|\| >=24.0.0`; unit & integration tests |
| `@vitejs/plugin-react` | `6.3.1` | `6.3.1` | MIT | Peer `vite ^8.0.0` — verify `vite` resolution at install time or pin compatible Vitest/plugin pair |
| `@testing-library/react` | `16.3.3` | `16.3.3` | MIT | Peer `react ^18 \|\| ^19` |
| `@testing-library/jest-dom` | `8.0.0` | `8.0.0` | MIT | DOM matchers for RTL |
| `jsdom` | `31.3.0` | `31.3.0` | MIT | Test DOM environment |
| `@playwright/test` | `1.66.1` | `1.66.1` | Apache-2.0 | `engines.node >=20`; reuse system Chrome if C: space is tight |
| `eslint` | `10.17.0` | **`9.39.5`** | MIT | **CRITICAL:** `eslint-config-next@16.5.3` bundles `eslint-plugin-react@7.37.0`, `eslint-plugin-jsx-a11y@6.10.0`, `typescript-eslint@8.56.0`; ESLint 9.x avoids peer/plugin breakage |
| `eslint-config-next` | `16.5.3` | `16.5.3` | MIT | Requires `eslint >=9.0.0` and `typescript >=4.8.4 <6.1.0` |
| `prettier` | `3.10.3` | `3.10.3` | MIT | Code formatting |
| `tsx` | `4.23.16` | `4.23.16` | MIT | Run `scripts/generate-demo-catalog.ts` & `validate-product-assets.ts` |
| `@types/react` / `@types/react-dom` / `@types/node` | `19.3.4` / `19.3.0` / `24.19.5` | Match exact | MIT | Matched to React 19.3 & Node 24 |

### Critical Compatibility Notes
1. **Do NOT use `typescript@7.x`** — incompatible with `eslint-config-next@16.5.3`'s peer range (`<6.1.0`).
2. **Do NOT use `eslint@10.x`** — safer to pin `9.39.5` alongside `eslint-config-next@16.5.3` plugins.
3. **Next.js 16 + R3F v9:**
   - Every `<Canvas>` wrapper must be a `'use client'` component loaded via `next/dynamic(..., { ssr: false })`.
   - `next.config.ts` must configure `transpilePackages: ['three', '@react-three/fiber', '@react-three/drei']`.
   - React 19 Strict Mode double-invokes effects in dev — ensure Three.js geometries, materials, and event listeners are cleanly disposed on unmount.
4. **Vitest + `@vitejs/plugin-react`:** Verify peer resolution of `vite` (`@vitejs/plugin-react@6.3.1` expects `vite ^8.0.0`) during post-approval install; if needed, omit `@vitejs/plugin-react` or install compatible `@vitejs/plugin-react@5` / `vite@7`.
5. **Styling system selection:** **Tailwind CSS v4** (`@tailwindcss/postcss`) as the single primary styling system, paired with CSS custom properties in `src/styles/tokens.css` for the Editorial Workspace Commerce palette, typography, and Studio neutral tokens.

---

## 3. Free-Tier & License Audit (Official Sources Checked 2026-12-19)

| Service / Tool | Official Source | License / Free Tier | Commercial Use? | Card Required? | Quotas / Restrictions | Local Alternative | Required? |
| --- | --- | --- | --- | --- | --- | --- | --- |
| **Next.js / React / Three.js / R3F / Drei / Zustand / Zod / RHF / TanStack / Supabase JS / Vitest** | npm registry (`npmjs.com`) & upstream GitHub | MIT (TS/Playwright: Apache-2.0; Lucide: ISC) | Yes | No | Open source; retain license notices | Runs 100% locally | Core |
| **Google Fonts via `next/font/google`** | `https://nextjs.org/docs/app/building-your-application/optimizing/fonts`, `https://fonts.google.com/about` | SIL OFL 1.1 (most fonts) | Yes (cannot resell raw font files) | No | Self-hosted at build time by Next.js; zero runtime Google requests | System font fallback stack | Optional (preferred) |
| **Supabase Free Tier (Cloud)** | `https://supabase.com/pricing` | Free ($0/mo) | Allowed under standard free tier (no SLA) | No | 2 active projects; **500 MB DB**; **50,000 MAU** Auth; **1 GB Storage**; **5 GB egress**; **auto-pauses after 1 week of inactivity**; no automated backups/PITR; 24h audit logs | Local Supabase (Docker) OR Local SQLite/JSON adapter | Optional |
| **Supabase CLI (Local)** | `https://supabase.com/docs/guides/local-development` | Apache-2.0 / MIT | Yes | No | Requires container runtime (Docker Desktop). Self-host stack docs cite **40 GB SSD min** (C: currently has 28.88 GB free) & 8 GB RAM | Isolated local file/SQLite repository adapter for zero-Docker dev | Optional |
| **Docker Desktop (Personal)** | `https://www.docker.com/pricing/` | Docker Personal ($0) | Only `< 250 employees` AND `< $10M annual revenue` | No | Paid subscription required for larger orgs | Local non-Docker adapter / hosted Supabase Free | Optional |
| **GitHub Free** | `https://github.com/pricing` | Free ($0) | Yes (repos); **NO** e-commerce on GitHub Pages | No | Unlimited private repos (up to 3 collaborators on personal free); 2,000 Actions min/mo for private repos; 500 MB packages | Local Git | Recommended |
| **Vercel Hobby** | `https://vercel.com/docs/plans/hobby`, `https://vercel.com/legal/terms` | Hobby ($0) | **NO — Personal / non-commercial only** | No | 100 GB Fast Data Transfer/mo; 1M function invocations/mo; 1 concurrent build; 45 min max build; pauses on limit breach | **Netlify Free** or **Cloudflare Pages** (commercial allowed) or local `next start` | Optional |
| **Netlify Free** | `https://www.netlify.com/pricing/` | Free ($0) | **Yes** | No | 300 pooled credits/mo hard cap (~20 prod deploys or ~15 GB bandwidth); pauses projects at limit | Cloudflare Pages / local | Alternative |
| **Cloudflare Pages / Workers Free** | `https://developers.cloudflare.com/workers/platform/limits/` | Free ($0) | **Yes** | No | Unlimited static bandwidth; 500 builds/mo; 100,000 Worker req/day (10 ms CPU/req); 25 MiB/file max | Netlify Free / local | Alternative |
| **Render Free** | `https://render.com/docs/free` | Free ($0) | **NO — Dev/test/experimentation only** | No | Sleeps after 15 min idle (~1 min cold start); 750 hrs/mo; free Postgres expires in 30 days | Supabase / Netlify / Cloudflare | **Not recommended** |
| **Payment Gateways** | — | Out of scope | — | — | Spec explicitly prohibits collecting card data or faking real payments | Clearly labelled **Demo Checkout** | N/A |
| **External AI / 3D / Image APIs** | — | **Excluded** | — | — | No paid APIs allowed | Deterministic TS recommendation engine + procedural Three.js + SVG/procedural images | **Excluded** |

> [!WARNING]
> **Key Free-Tier Finding — Vercel Hobby vs. Commercial Use:** Vercel Hobby strictly forbids commercial use under its Terms of Service. If DESKORA is deployed strictly as a Task 5 student assessment / personal portfolio demo, Vercel Hobby is free and works natively with Next.js 16. If DESKORA will ever be operated commercially, deploy to **Netlify Free**, **Cloudflare Pages** (via OpenNext adapter), or upgrade to Vercel Pro.

---

## 4. Asset Audit Summary

Full registry maintained in [`docs/ASSET_LICENSES.md`](ASSET_LICENSES.md).

- **Blender availability:** **Not installed** on this machine.
- **3D model strategy:** **100% original procedural Three.js geometry** built in TypeScript (`src/features/workspace-studio/objects/`) using real-world metric units (`1 unit = 1 meter`), reusable parametric parts, physically-based materials (`MeshStandardMaterial`), and product-specific dimension/finish parameters. Optional `.glb` URL field supported in metadata schema for future Blender-exported upgrades.
- **Target product count:** **30 fictional DESKORA products** across all 10 required categories (within the spec's 24–36 range). Every single product has both a procedural 3D representation **and** a non-3D fallback preview.
- **2D editorial / catalog images:** Original, license-clean assets only (custom-rendered SVG/editorial studio compositions, and/or headless Chromium-captured renders of our own procedural DESKORA 3D Studio scenes saved to `public/images/` as WebP/PNG — 100% original, zero copyright issues, zero external paid APIs!).
- **Polygon & texture budgets:** Target `< 15k` triangles per individual desk item (`< 120k` triangles total scene), `<= 1024px` procedural canvas textures where used, shared geometry/material disposal lifecycle.

---

## 5. Architecture & Risk Audit

### Persistence Strategy (Dual-Adapter Repository Pattern)
Because Docker Desktop is currently **stopped** and C: has **28.88 GB free**, DESKORA should implement a strict **Repository Interface** (`src/lib/db/`) with two explicit modes selected by env var `DESKORA_DATA_MODE`:
1. **`supabase` mode (Production / Full Local Stack):** PostgreSQL + Supabase Auth + RLS + committed SQL migrations (`supabase/migrations/`) and `supabase/seed.sql`. Runs against local Supabase (Docker) or a hosted Supabase Free project. Enforces owner-scoped RLS on `workspaces`, `workspace_profiles`, `carts`, `orders`, and `profiles`.
2. **`local` mode (Zero-Docker Local Dev & Automated Demo/Test Mode):** Isolated server-side local JSON/SQLite store stored in `.data/` (gitignored, never silently replacing production data). Clearly displays a `"Local demo storage mode"` badge in the UI when active, and supports the same server-side Zod validation, paise integer price recalculation, order creation, and scoped demo session ownership.
- **Critical rule from spec:** In production (`NODE_ENV === 'production'`), if `DESKORA_DATA_MODE=supabase` is missing valid credentials, fail fast with a clear configuration error rather than silently downgrading to browser storage.
- **Guest workspaces:** Stored in `localStorage` with an explicit device-specific notice and a tested merge flow after sign-in (`guest -> authenticated`).

### Key Risks & Mitigations
| Risk | Severity | Mitigation |
| --- | --- | --- |
| Disk space on `C:` (28.88 GB free) | Medium | Keep `local` mode default for day-to-day tests; skip downloading extra Playwright browsers if system Chrome/Edge works (`channel: 'chrome'`); prune Docker build cache if Supabase stack is pulled. |
| Docker Desktop not running | Medium | Design dual-mode `src/lib/db/` adapter + still deliver complete `supabase/migrations/*.sql` and `supabase/seed.sql` ready to run once Docker is started. |
| `.git` exists in `C:\Users\sv computers` | High | Run `git init` inside `deskora/` as Step 1 of implementation so commits are strictly isolated. |
| `typescript@7` / `eslint@10` incompatibility | High | Pin `typescript@5.9.3` and `eslint@9.39.5` in `package.json`. |
| WebGL unavailable / context loss on low-end GPUs | High | ErrorBoundary + `webglcontextlost` listener + automatic fallback to a clean 2D product-list / slot-based Workspace Builder that still maps to cart & save. |
| Client tampering with prices/totals | High | All currency stored in integer **paise**; Checkout & Order Server Actions / API Routes recompute totals strictly from server catalog records using Zod validation. |
| Vercel Hobby commercial restriction | Medium | Document clearly; label DESKORA as Task 5 demo; provide Netlify/Cloudflare deployment notes alongside Vercel. |
| Unverified Supabase inactivity pause | Low | Document 7-day auto-pause; keep local seed scripts repeatable. |

---

## 6. Proposed Setup Commands (For Post-Approval Execution Only)

> Do **not** run these until the owner explicitly approves [`docs/IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md).

```powershell
# 1. Isolate git repository inside deskora
cd "c:\Users\sv computers\Desktop\auspify\deskora"
git init

# 2. Initialize project & install pinned free dependencies (exact versions verified above)
npm init -y
npm install next@16.5.3 react@19.3.1 react-dom@19.3.1 tailwindcss@4.3.5 @tailwindcss/postcss@4.3.5 lucide-react@1.94.0 three@0.187.0 @react-three/fiber@9.8.2 @react-three/drei@10.7.9 zustand@5.1.0 zod@4.6.7 react-hook-form@7.94.0 @hookform/resolvers@7.0.22 @supabase/supabase-js@2.120.1 @supabase/ssr@0.12.7
npm install -D typescript@5.9.3 @types/node@24.19.5 @types/react@19.3.4 @types/react-dom@19.3.0 @types/three@0.187.0 eslint@9.39.5 eslint-config-next@16.5.3 prettier@3.10.3 tsx@4.23.16 vitest@5.1.2 @testing-library/react@16.3.3 @testing-library/jest-dom@8.0.0 jsdom@31.3.0 @playwright/test@1.66.1

# 3. Optional local Supabase (only after starting Docker Desktop & checking C: disk space)
supabase init
supabase start
```

---

## 7. Approval Items / Resolved Decisions

All 5 open decisions were confirmed by the owner on 2026-12-19:
1. **Folder / Brand Name:** **Decided — `deskora/`** (aligned to brand `DESKORA` and `spec.md` Section 17).
2. **Primary Accent Color:** **Decided — Muted Forest Green (`#2F5241`)** paired with warm off-white (`#F7F5F0`) and charcoal (`#1E1D1B`).
3. **Persistence Mode:** **Decided — Dual-mode** (`local` zero-Docker server store default for immediate local testing + full committed `supabase/` SQL migrations/RLS ready for Docker/Cloud Supabase).
4. **Hosting Target:** **Decided — Vercel Hobby** (strictly personal/non-commercial Task 5 assessment demo; Netlify Free / Cloudflare Pages noted as commercial alternatives).
5. **Product Imagery Strategy:** **Decided — Original procedural 3D Studio renders + crisp editorial SVGs** (zero external copyrights, 100% matching the 3D editor).

Implementation remains paused at the STOP gate pending explicit instruction to begin coding.
