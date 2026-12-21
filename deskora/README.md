# DESKORA

> **Design your space. Build your productivity.**

DESKORA is a workspace discovery, deterministic recommendation, interactive 3D desk design, and e-commerce platform built with free, open-source tools.

## Five Connected Stages
1. **Discover** (`/workspace/discover`) — 5-step onboarding collecting roles, purpose, room/desk dimensions, owned gear, INR budget, and handedness/style preferences.
2. **Recommend** (`/workspace/recommendations`) — Deterministic local TypeScript scoring engine (`src/features/recommendations/engine.ts`) with budget-aware recommendations, one-click **Remove optional items** and **Fit within target budget** controls, owned-gear exclusion, and out-of-stock substitution.
3. **Design — DESKORA Studio** (`/studio/[workspaceId]`) — Interactive Three.js / React Three Fiber v9 room editor with original metric procedural models for all 30 products, 4 room themes, handedness presets, undo/redo (50 steps), keyboard controls, finish swatches, mobile tab drawers, and an accessible **2D fallback** if WebGL is unavailable.
4. **Shop** (`/shop`, `/categories/[slug]`, `/products/[slug]`, `/cart`, `/checkout`, `/orders/[orderId]`, `/admin/orders`) — 30 products across 10 categories with 40 local `.jpg` photos (13 original Nano Banana renders + 27 free Unsplash License photos), URL-shareable search/filter/sort, persistent cart, disabled checkout button when out-of-stock items are present, live stock deduction/restoration, server-side integer-paise pricing, multi-order guest history (up to 20 orders via `HttpOnly` SHA-256 cookies), Order Status Stepper (`Placed → Processing → Shipped → Delivered` / `Cancelled`), and an RBAC-protected **Admin Order & Inventory Dashboard**.
5. **Save & Inspiration** (`/inspiration`, `/account`, `/account/workspaces`, `/account/orders`, `/studio/shared/[token]`) — Complete 9-card Workspace Inspiration grid with a multi-role **Combine & Customize** bar, direct header **Log in / Sign up / Sign out** controls, guest-to-account workspace sync, rename/duplicate/delete, and non-PII SHA-256 read-only share links.

## Tech Stack
- **Frontend:** Next.js 16.5.3 (App Router), React 19.3.1, TypeScript 5.9.3 (strict), Tailwind CSS v4, Lucide React
- **3D:** Three.js 0.187.0, React Three Fiber 9.8.2, Drei 10.7.9, Zustand 5.1.0
- **Validation & Data:** Zod 4.6.7, dual-mode repository (`local` `.data/deskora-db.json` store with scrypt auth + `supabase` hardened PostgreSQL 17 migrations in `supabase/migrations/0001–0004.sql` under the isolated **`deskora`** schema — **verified live `HTTP 200 OK`**, 14 tables, shared cleanly alongside `lumio` with zero collisions)
- **Testing:** Vitest 5 (20 unit tests), Testing Library, Playwright (system Chrome channel), ESLint 9, Prettier

## Local Setup & Commands

```powershell
# 1. Install dependencies
npm install

# 2. Configure environment (optional — defaults to DESKORA_DATA_MODE=local)
Copy-Item .env.example .env.local

# 3. Validate catalog & assets
npm run validate:assets

# 4. Run dev server
npm run dev

# 5. Full verification suite
npm run typecheck
npm run lint
npm run test
npm run build
npm run test:e2e
```

## Admin Dashboard Access
Sign up or log in at `/account?tab=signup` using the email configured in `DESKORA_ADMIN_EMAIL` (default `admin@deskora.space`, zero hardcoded passwords), then open `/admin/orders` to manage order statuses and live variant inventory.

## Optional Supabase Setup (PostgreSQL 15+ / 17)
```powershell
supabase start
supabase db reset   # applies supabase/migrations/0001–0004.sql + supabase/seed.sql
```
Set `DESKORA_DATA_MODE=supabase`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and server-only `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`. Never expose `SUPABASE_SERVICE_ROLE_KEY` in client code or commit `.env.local`.

## Honest Boundaries
- No online payment cards/CVVs are collected or charged.
- Automated SMTP email receipts are not configured in this environment.
- Live PostgreSQL/Supabase RLS execution (`SEC-01`–`SEC-30`) awaits Docker Desktop or a hosted Supabase project.
- **Vercel Hobby** hosting strictly permits personal/non-commercial demo use; use **Netlify Free** or **Cloudflare Pages** for commercial hosting.

## Documentation
- [`spec.md`](spec.md)
- [`docs/PREREQUISITE_AUDIT.md`](docs/PREREQUISITE_AUDIT.md)
- [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md)
- [`docs/DATABASE_SECURITY_AUDIT.md`](docs/DATABASE_SECURITY_AUDIT.md)
- [`docs/ASSET_LICENSES.md`](docs/ASSET_LICENSES.md)
- [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md)
- [`docs/TESTING.md`](docs/TESTING.md)
