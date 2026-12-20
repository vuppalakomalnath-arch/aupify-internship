# DESKORA — Testing Strategy & Results (`docs/TESTING.md`)

- **Static & Asset Verification:** `npm run validate:assets`, `npm run typecheck`, `npm run lint`
- **Unit Tests (Vitest):**
  - `tests/unit/recommendations.test.ts` — determinism, owned-gear exclusion, compact sizing, out-of-stock handling, left-handed note, budget delta, essential-first ordering
  - `tests/unit/pricing-cart.test.ts` — integer paise math, demo shipping threshold, duplicate merging, mismatched `(productId, variantId)` rejection, out-of-stock exclusion
  - `tests/unit/studio-store.test.ts` — add/undo/redo, room theme independence from product finishes, left-handed placement preset, `v0 -> v1` migration
  - `tests/unit/catalog-seo.test.ts` — filtering/sorting, `Product` JSON-LD (zero fake reviews/ratings), `Article` JSON-LD
- **End-to-End Tests (Playwright, Chrome channel):**
  - `tests/e2e/deskora.spec.ts` — full 5-stage journey (Discover → Recommend → Studio 2D/Save → Product → Cart → Demo Checkout → Order confirmation) plus 390px mobile viewport checks
- **Supabase PostgreSQL / RLS Security Matrix (`SEC-01`–`SEC-30`):**
  - Documented in [`docs/DATABASE_SECURITY_AUDIT.md`](DATABASE_SECURITY_AUDIT.md).
  - Status: **`NOT EXECUTED`** locally because Docker Desktop daemon is stopped (`C:` has 28.88 GB free). Run `supabase start && supabase db reset && supabase test db` when Docker or a hosted Supabase Free project is available.
