# DESKORA — Architecture Overview (`docs/ARCHITECTURE.md`)

- **Runtime:** Next.js 16.5.3 App Router + React 19.3.1 + TypeScript 5.9.3 (strict)
- **Styling:** Tailwind CSS v4 + CSS design tokens in `src/app/globals.css`
- **3D Engine:** Three.js 0.187.0 + React Three Fiber 9.8.2 + Drei 10.7.9 + Zustand 5.1.0 (isolated behind `next/dynamic({ ssr: false })` on `/studio/[workspaceId]`)
- **Validation:** Zod 4.6.7 on every API boundary, form submission, and workspace migration (`schemaVersion: 1`)
- **Persistence:** Explicit dual-mode adapter selected via `DESKORA_DATA_MODE` (`local` zero-Docker `.data/deskora-db.json` store with scrypt auth & SHA-256 hashed tokens, OR `supabase` PostgreSQL 15+/17 with `supabase/migrations/0001–0004.sql` & `supabase/seed.sql`)

## Security Boundaries
- Currency always stored & computed in integer **paise** server-side (`src/lib/pricing/calculateTotals.ts`).
- Orders store immutable item/price/address snapshots (`payment_status = 'demo_not_collected'`).
- Owner-scoped access enforced for workspaces, carts, and orders; shared workspace links use SHA-256 `share_token_hash` returning strictly non-PII fields.
- `SUPABASE_SERVICE_ROLE_KEY` is restricted exclusively to server code (`src/lib/db/config.ts` throws if imported in browser).
- Child tables (`workspace_items`, `cart_items`, `order_items`) omit `owner_id` in PostgreSQL and enforce ownership via parent `EXISTS` RLS checks (`USING` + `WITH CHECK`).

## 3D Studio Fallback
When WebGL is unavailable, loses context (`webglcontextlost`), or encounters a runtime error, `StudioShell` automatically falls back to the accessible 2D product-list Workspace Builder keeping finish selection, pricing, save, and add-to-cart functional.
