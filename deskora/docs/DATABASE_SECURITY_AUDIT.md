# DESKORA — Database Foreign Key & Supabase RLS Security Verification (`docs/DATABASE_SECURITY_AUDIT.md`)

- **Audit date:** 2026-12-19 (Updated — Final Database Integrity Corrections pass)
- **PostgreSQL target:** PostgreSQL **15+** (Supabase defaults to **PostgreSQL 17**, which natively supports column-specific `ON DELETE SET NULL (column)`).
- **Audited directory:** `c:\Users\sv computers\Desktop\auspify\deskora`
- **Actual files inspected:** `spec.md`, `docs/PREREQUISITE_AUDIT.md`, `docs/ASSET_LICENSES.md`, `docs/IMPLEMENTATION_PLAN.md`
- **Live environment:** Docker daemon **NOT RUNNING** (`dockerDesktopLinuxEngine` pipe unavailable). No Supabase database, SQL migration files, `supabase/config.toml`, TypeScript types, or runtime code exist yet.
- **Scope constraint:** Audit & documentation corrections only. **No dependencies installed, no SQL migration files created, no database modified, no Docker started, no application code written.**

---

## 1. Executive Summary

- **Overall database readiness:** **Pre-implementation documentation audit complete — critical & high design flaws discovered in the original `IMPLEMENTATION_PLAN.md` Section 2 have been corrected in documentation.** However, actual SQL migration files, Supabase config, and runtime auth/DB code are **NOT IMPLEMENTED**, and live RLS execution tests are **NOT EXECUTED**.
- **Critical security risks identified in original plan (now corrected in `IMPLEMENTATION_PLAN.md`):**
  1. Blanket `auth.uid() = owner_id` RLS rule incorrectly applied to `profiles`, `workspace_items`, `cart_items`, and `order_items` (none of which have an `owner_id` column).
  2. Broad `is_public_readonly = true` RLS SELECT policy on `workspaces` would allow anonymous enumeration of all shared workspaces without possessing a share token.
  3. Zero `.sql` migrations or runtime DB/auth implementations exist yet (`NOT IMPLEMENTED`).
- **Foreign key integrity status (post-correction):** Uniform **`UUID`** PK/FK strategy adopted across all 14 tables; composite FK `(product_id, variant_id)` prevents cross-product variant hijacking; explicit `ON DELETE` retention rules protect order history (`ON DELETE RESTRICT` on `order_items -> orders`, `ON DELETE SET NULL` on `order_items -> products` & `orders -> auth.users`).
- **RLS status (post-correction):** Least-privilege `REVOKE ALL` + explicit `GRANT`, `ENABLE` + `FORCE ROW LEVEL SECURITY`, parent-child `EXISTS` ownership checks with both `USING` and `WITH CHECK` on child tables, client `SELECT`-only on `orders`/`order_items`, zero `anon` PostgREST access to guest carts/orders.

---

## 2. Actual Schema Inventory (File Audit + Corrected Proposed Design)

**Important honesty note:** Every file inside `deskora/` was inspected via recursive directory listing. Only 4 markdown files exist (`spec.md`, `docs/PREREQUISITE_AUDIT.md`, `docs/ASSET_LICENSES.md`, `docs/IMPLEMENTATION_PLAN.md`). There are **no `.sql` migration files, no `supabase/config.toml`, and no `src/` TypeScript files** (`NOT IMPLEMENTED`).

Below is the **corrected 14-table schema inventory** documented in [`docs/IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md) Section 2 (all PKs and FKs strictly **`UUID`**):

| Table | Implementation Status | Primary Key (Type) | Foreign Keys (Type → Target) | Unique Constraints | Key Indexes |
| --- | --- | --- | --- | --- | --- |
| `product_categories` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | — | `slug` | `slug`, `sort_order` |
| `products` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | `category_id` (`UUID` → `product_categories.id`) | `slug`, `sku` | `slug`, `category_id`, `is_published`, `stock_status`, `price_paise` |
| `product_variants` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | `product_id` (`UUID` → `products.id`) | `sku`, `(product_id, id)` | `product_id`, partial unique `(product_id) WHERE is_default = true` |
| `product_assets` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | `product_id` (`UUID` → `products.id`) | — | `product_id`, `(product_id, asset_type)` |
| `workspace_presets` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | — | `slug` | `slug`, `role_key`, `is_published` |
| `guides` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | — | `slug` | `slug`, `is_published` |
| `profiles` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | `id` (`UUID` → `auth.users.id`) | PK | PK (`id`) |
| `workspace_profiles` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | `owner_id` (`UUID` → `auth.users.id`) | `(id, owner_id)` | `owner_id` |
| `workspaces` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | `owner_id` (`UUID` → `auth.users.id`), `(profile_id, owner_id)` (`UUID, UUID` → `workspace_profiles(id, owner_id)` PG 15+ `ON DELETE SET NULL (profile_id)`) | `share_token_hash` (NULLable) | `owner_id`, `(profile_id, owner_id)`, `share_token_hash` |
| `workspace_items` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | `workspace_id` (`UUID` → `workspaces.id`), `product_id` (`UUID` → `products.id`), `(product_id, variant_id)` (`UUID, UUID` → `product_variants(product_id, id)`) | `(workspace_id, instance_key)` | `workspace_id`, `product_id`, `(product_id, variant_id)` |
| `carts` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | `owner_id` (`UUID` NULL → `auth.users.id`) | `guest_token_hash` (NULLable) | `owner_id`, `guest_token_hash`, `expires_at` |
| `cart_items` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | `cart_id` (`UUID` → `carts.id`), `product_id` (`UUID` → `products.id`), `(product_id, variant_id)` (`UUID, UUID` → `product_variants(product_id, id)`) | `(cart_id, product_id, variant_id)` | `cart_id`, `product_id` |
| `orders` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | `owner_id` (`UUID` NULL → `auth.users.id`) | `order_ref` | `owner_id`, `order_ref`, `status`, `created_at` |
| `order_items` | `NOT IMPLEMENTED` (Doc corrected) | `id` (`UUID`) | `order_id` (`UUID` → `orders.id`), `product_id` (`UUID` NULL → `products.id`), `(product_id, variant_id)` (`UUID, UUID` → `product_variants(product_id, id)` PG 15+ `ON DELETE SET NULL (variant_id)`) | — | `order_id`, `product_id`, `(product_id, variant_id)` |

*(Optional `addresses` table from `spec.md` §11 is intentionally deferred in v1 because delivery addresses are snapshotted per order, minimizing personal data retention.)*

---

## 3. Foreign Key Verification Matrix (Corrected Design)

| # | Source Table & Column | Target Table & Column | Type Match | Nullability | Referential Action (`ON DELETE`) | Rationale | Status |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | `profiles.id` | `auth.users.id` | `UUID` = `UUID` | `NOT NULL` | `CASCADE` | Profile record belongs strictly to the Auth user lifecycle | Corrected in doc |
| 2 | `workspace_profiles.owner_id` | `auth.users.id` | `UUID` = `UUID` | `NOT NULL` | `CASCADE` | Removes personal discovery answers when user deletes account | Corrected in doc |
| 3 | `workspaces.owner_id` | `auth.users.id` | `UUID` = `UUID` | `NOT NULL` | `CASCADE` | Removes saved workspaces on account deletion (guest saves stay in `localStorage`) | Corrected in doc |
| 4 | `workspaces.(profile_id, owner_id)` | `workspace_profiles.(id, owner_id)` | `(UUID, UUID)` | `profile_id NULL`, `owner_id NOT NULL` | `SET NULL (profile_id)` (PG 15+) | Engine-level proof that linked profile belongs to same user; deleting a profile clears **only** `profile_id` and never `owner_id` | Corrected (final pass) |
| 5 | `workspace_items.workspace_id` | `workspaces.id` | `UUID` = `UUID` | `NOT NULL` | `CASCADE` | Deleting a workspace removes its placed scene objects cleanly | Corrected in doc |
| 6 | `workspace_items.product_id` | `products.id` | `UUID` = `UUID` | `NOT NULL` | `RESTRICT` | Prevents silently breaking active 3D workspaces; archive products via `is_published = false` instead | Corrected in doc (was `TEXT FK`, no action) |
| 7 | `workspace_items.(product_id, variant_id)` | `product_variants.(product_id, id)` | `(UUID, UUID)` | `variant_id NULL` | `RESTRICT` | Guarantees variant belongs to the exact referenced product | Corrected in doc (was missing composite FK) |
| 8 | `carts.owner_id` | `auth.users.id` | `UUID` = `UUID` | `NULL` (XOR `guest_token_hash`) | `CASCADE` | Removes user cart on account deletion | Corrected in doc |
| 9 | `cart_items.cart_id` | `carts.id` | `UUID` = `UUID` | `NOT NULL` | `CASCADE` | Deleting/expiring a cart removes its transient line items | Corrected in doc |
| 10 | `cart_items.product_id` | `products.id` | `UUID` = `UUID` | `NOT NULL` | `RESTRICT` | Archive via `is_published = false` instead of hard delete | Corrected in doc (was `TEXT FK`, no action) |
| 11 | `cart_items.(product_id, variant_id)` | `product_variants.(product_id, id)` | `(UUID, UUID)` | `NOT NULL` | `RESTRICT` | Blocks pairing Product A with cheap Product B's `variant_id` | Corrected in doc (was missing composite FK) |
| 12 | `orders.owner_id` | `auth.users.id` | `UUID` = `UUID` | `NULL` (`is_user_deleted` flag + `BEFORE DELETE` trigger) | `SET NULL` | `BEFORE DELETE ON auth.users` sets `owner_id = NULL`, `is_user_deleted = TRUE` & scrubs contact/street PII before RI trigger fires — avoids `23514` check violation | Corrected (final pass) |
| 13 | `order_items.order_id` | `orders.id` | `UUID` = `UUID` | `NOT NULL` | `RESTRICT` | **Preserves order history**; orders must never cascade-delete line items | Corrected in doc (was `CASCADE`!) |
| 14 | `order_items.product_id` | `products.id` | `UUID` = `UUID` | `NULL` | `SET NULL` (paired w/ `BEFORE DELETE` trigger) | Preserves snapshot columns even if a catalog product is removed; trigger nulls `(product_id, variant_id)` atomically | Corrected (final pass) |
| 15 | `order_items.(product_id, variant_id)` | `product_variants.(product_id, id)` | `(UUID, UUID)` | `variant_id NULL` (`CHECK variant_id IS NULL OR product_id IS NOT NULL`) | `SET NULL (variant_id)` (PG 15+) | Guarantees variant belongs to `product_id` (even for `service_role`); deleting a variant clears only `variant_id` and preserves `variant_name_snapshot` / `sku_snapshot` | Corrected (final pass) |
| 16 | `products.category_id` | `product_categories.id` | `UUID` = `UUID` | `NOT NULL` | `RESTRICT` | Prevents accidentally deleting a category that still holds products | Corrected in doc |
| 17 | `product_variants.product_id` | `products.id` | `UUID` = `UUID` | `NOT NULL` | `CASCADE` | Variants have no standalone meaning outside their parent product | Corrected in doc |
| 18 | `product_assets.product_id` | `products.id` | `UUID` = `UUID` | `NOT NULL` | `CASCADE` | 3D/image asset metadata lifecycle follows its parent product | Corrected in doc |

**Note on `ON UPDATE`:** Because all PKs are immutable surrogate `UUID`s, default PostgreSQL `ON UPDATE NO ACTION` is appropriate.

---

## 4. RLS Policy Matrix (Corrected Design — Not Yet Deployed)

Every table must execute `REVOKE ALL ON TABLE ... FROM PUBLIC, anon, authenticated;`, `ALTER TABLE ... ENABLE ROW LEVEL SECURITY;`, and `ALTER TABLE ... FORCE ROW LEVEL SECURITY;` before applying least-privilege grants. *(All policies below are design-verified in `IMPLEMENTATION_PLAN.md`; live DB execution is `NOT IMPLEMENTED` / `NOT EXECUTED`.)*

| Table | `ENABLE` / `FORCE` RLS | `SELECT` | `INSERT` | `UPDATE` | `DELETE` | Ownership Validation | `anon` Access | Remaining Issues |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `product_categories` | Required | `true` (`anon`, `auth`) | Denied (server only) | Denied | Denied | Public catalog | Read-only | None once implemented |
| `products` | Required | `is_published = true` | Denied | Denied | Denied | Public catalog | Read-only published | None once implemented |
| `product_variants` | Required | Parent product `is_published = true` | Denied | Denied | Denied | Via `EXISTS products` | Read-only published | None once implemented |
| `product_assets` | Required | Parent product `is_published = true` | Denied | Denied | Denied | Via `EXISTS products` | Read-only published | None once implemented |
| `workspace_presets` | Required | `is_published = true` | Denied | Denied | Denied | Public presets | Read-only published | None once implemented |
| `guides` | Required | `is_published = true` | Denied | Denied | Denied | Public guides | Read-only published | None once implemented |
| `profiles` | Required | `id = (SELECT auth.uid())` | Denied (trigger only) | `id = (SELECT auth.uid())` **column-level `(display_name)` only** | Denied | Direct PK = `auth.uid()` | **Denied** | None once implemented |
| `workspace_profiles` | Required | `owner_id = (SELECT auth.uid())` | `WITH CHECK (owner_id = (SELECT auth.uid()))` | `USING` + `WITH CHECK` same | `USING (owner_id = (SELECT auth.uid()))` | Direct `owner_id` | **Denied** | None once implemented |
| `workspaces` | Required | `owner_id = (SELECT auth.uid())` *(NO `OR is_public_readonly`!)* | `WITH CHECK` owner + `profile_id` belongs to self or NULL | `USING` + `WITH CHECK` same | `USING (owner_id = (SELECT auth.uid()))` | Direct `owner_id` + `profile_id` check | **Denied** (shares use server/RPC by hashed token) | None once implemented |
| `workspace_items` | Required | `EXISTS parent workspaces` owned by `auth.uid()` | `WITH CHECK EXISTS parent workspaces` owned by `auth.uid()` | `USING` + `WITH CHECK EXISTS parent` *(blocks reparenting!)* | `USING EXISTS parent` | **Parent join (no `owner_id` col)** | **Denied** | None once implemented |
| `carts` | Required | `owner_id = (SELECT auth.uid()) AND guest_token_hash IS NULL` | `WITH CHECK` same | `USING` + `WITH CHECK` same | `USING` same | Direct `owner_id` | **Denied** (guest carts server-only) | None once implemented |
| `cart_items` | Required | `EXISTS parent carts` owned by `auth.uid()` | `WITH CHECK EXISTS parent carts` owned by `auth.uid()` | `USING` + `WITH CHECK EXISTS parent` | `USING EXISTS parent` | **Parent join (no `owner_id` col)** | **Denied** | None once implemented |
| `orders` | Required | `owner_id = (SELECT auth.uid())` | **Denied** (server only) | **Denied** (server cancel RPC/route only) | **Denied** | Direct `owner_id` | **Denied** (guest receipts server-only) | None once implemented |
| `order_items` | Required | `EXISTS parent orders` owned by `auth.uid()` | **Denied** (server only) | **Denied** (immutable) | **Denied** (immutable) | **Parent join (no `owner_id` col)** | **Denied** | None once implemented |

### Storage Policies
Supabase Storage is **not used in v1** (original product & inspiration assets are bundled statically in `public/images/`). If user uploads are added later, require a private bucket with owner-prefixed path policies (`(storage.foldername(name))[1] = (SELECT auth.uid())::text`).

### Privileged SQL Functions (`SECURITY DEFINER`)
Required functions when writing `0004_rls_indexes_functions.sql`:
1. **`public.handle_new_user()`** — trigger on `auth.users AFTER INSERT`, creates `public.profiles(id)` row. Must declare `SECURITY DEFINER SET search_path = ''`, and `REVOKE EXECUTE ... FROM PUBLIC, anon, authenticated;`.
2. **`public.get_shared_workspace_by_token(p_token_hash text)`** — validates `char_length(p_token_hash) = 64`, checks `is_public_readonly = true` AND `(share_expires_at IS NULL OR share_expires_at > now())`, returns **strictly non-PII** fields (`id`, `name`, `theme_key`, `handedness`, `camera_state`, `items[]` JSON). Must declare `SECURITY DEFINER SET search_path = ''`.
3. **`public.handle_user_deleted()`** — trigger on `auth.users BEFORE DELETE`, atomically sets `orders.owner_id = NULL`, `orders.is_user_deleted = TRUE`, and scrubs contact/street PII **before** `RI_FKey_setnull_del` fires. Must declare `SECURITY DEFINER SET search_path = ''`, and `REVOKE EXECUTE ... FROM PUBLIC, anon, authenticated;`.
4. **`public.detach_order_items_on_product_delete()`** — trigger on `public.products BEFORE DELETE`, atomically runs `UPDATE public.order_items SET product_id = NULL, variant_id = NULL WHERE product_id = OLD.id;` so both columns clear together (avoiding `CHECK` trigger-order race with `product_id` FK). Must declare `SECURITY DEFINER SET search_path = ''`, and `REVOKE EXECUTE ... FROM PUBLIC, anon, authenticated;`.
5. **`public.set_updated_at()`** — `SECURITY INVOKER SET search_path = ''`.

---

## 5. Vulnerability Report

| ID | Severity | File & Location | Actual Problem | Why It Is Dangerous | Recommended Correction | Applied? |
| --- | --- | --- | --- | --- | --- | --- |
| `DB-001` | **CRITICAL** | `docs/IMPLEMENTATION_PLAN.md:88` (original) | Blanket RLS rule `auth.uid() = owner_id` listed for `profiles`, `workspace_items`, `cart_items`, and `order_items` | None of those 4 tables have an `owner_id` column. Migration fails OR pressures devs into denormalized `owner_id` columns that can drift from parent ownership. | Use `id = (SELECT auth.uid())` for `profiles`, and `EXISTS` parent-ownership checks (`USING` + `WITH CHECK`) for `workspace_items`, `cart_items`, and `order_items`. | **Yes (doc corrected)** |
| `DB-002` | **CRITICAL** | `docs/IMPLEMENTATION_PLAN.md:88` (original) | Broad `OR is_public_readonly = true` SELECT policy proposed on `workspaces`, with no safe policy for `workspace_items` | Any anonymous user could enumerate every shared workspace via PostgREST without knowing the secret `share_token`, leaking user layouts and `profile_id` refs. | Remove broad policy; keep `workspaces` owner-only; expose shared read-only snapshots exclusively via hashed `share_token_hash` server lookup / `SECURITY DEFINER` RPC returning non-PII fields only. | **Yes (doc corrected)** |
| `DB-003` | **CRITICAL** | `deskora/supabase/` (missing) | SQL migrations, seed, `supabase/config.toml`, and DB/auth TypeScript layer do not exist yet | Zero executable enforcement exists today; design correctness alone does not secure a database. | Implement `0001_catalog.sql`–`0004_rls_indexes_functions.sql` and `seed.sql` in Milestone 0 and execute live tests before launch. | **No (`NOT IMPLEMENTED` — STOP gate)** |
| `DB-004` | **HIGH** | `docs/IMPLEMENTATION_PLAN.md:70-85` (original) | Catalog PK types unspecified while child FKs (`workspace_items`, `cart_items`, `order_items`) declared `TEXT FK` | Mixing `UUID` PKs with `TEXT` FKs causes migration failure, broken joins, and inconsistent client validation. | Standardize every PK and FK across all 14 tables to `UUID` (with fixed deterministic UUIDs in `seed.sql` and `slug`/`sku` as `TEXT UNIQUE`). | **Yes (doc corrected)** |
| `DB-005` | **HIGH** | `docs/IMPLEMENTATION_PLAN.md:80,83,85` (original) | Missing composite FK `(product_id, variant_id) -> product_variants(product_id, id)` on `workspace_items` & `cart_items`; `order_items.product_id/variant_id` lacked `REFERENCES` | A tampered request could pair an expensive product's `product_id` with an unrelated cheap product's `variant_id`, bypassing price intent or creating corrupt references. | Add `UNIQUE (product_id, id)` on `product_variants` and composite FKs on `workspace_items` and `cart_items`; add `ON DELETE SET NULL` FKs on `order_items`. | **Yes (doc corrected)** |
| `DB-006` | **HIGH** | `docs/IMPLEMENTATION_PLAN.md:84-85,88` (original) | Client `INSERT`/`UPDATE` on `orders` and `order_items` not explicitly forbidden; `order_items.order_id` had `ON DELETE CASCADE` | Users could tamper with totals, `payment_status`, or `status`, or deleting an order could wipe historical line items. | Revoke client `INSERT`/`UPDATE`/`DELETE` on `orders` and `order_items` (server-side only); change `order_items.order_id` to `ON DELETE RESTRICT`; enforce `total_paise = subtotal_paise + shipping_paise + tax_paise` and `line_total_paise = unit_price_paise_snapshot * quantity`. | **Yes (doc corrected)** |
| `DB-007` | **HIGH** | `docs/IMPLEMENTATION_PLAN.md:82,84` (original) | `carts.guest_token` stored unhashed with no expiration and no explicit block on `anon` PostgREST access | Token leaks from DB dumps expose guest carts; predictable/unexpired tokens enable session hijacking. | Store only SHA-256 `guest_token_hash`, add `expires_at NOT NULL`, enforce XOR `CHECK` (`owner_id` vs `guest_token_hash`), block all `anon` PostgREST access, issue `HttpOnly; Secure; SameSite=Lax` cookies server-side. | **Yes (doc corrected)** |
| `DB-008` | **MEDIUM** | `docs/IMPLEMENTATION_PLAN.md:79` (original) | `workspaces.profile_id` had no ownership check preventing linking to another user's `workspace_profile` | Cross-tenant FK reference leak (User A attaches User B's `profile_id`). | Enforce `profile_id IS NULL OR EXISTS (SELECT 1 FROM workspace_profiles wp WHERE wp.id = profile_id AND wp.owner_id = (SELECT auth.uid()))` in `workspaces` `WITH CHECK`. | **Yes (doc corrected)** |
| `DB-009` | **MEDIUM** | `docs/IMPLEMENTATION_PLAN.md:88` (original) | Missing explicit `REVOKE ALL`, least-privilege `GRANT`, `FORCE ROW LEVEL SECURITY`, and column-level `profiles` update grant | Relies solely on default Supabase role grants; risk of future privilege escalation (`role`, `id`, `created_at`). | Document explicit `REVOKE`/`GRANT`, `FORCE ROW LEVEL SECURITY`, and `GRANT UPDATE (display_name) ON public.profiles TO authenticated`. | **Yes (doc corrected)** |
| `DB-010` | **MEDIUM** | `docs/IMPLEMENTATION_PLAN.md:70-85` (original) | Missing `CHECK` constraints (`price_paise`, `stock_qty`, `scale_uniform`, `color_hex`, `payment_status = 'demo_not_collected'`, non-empty workspace name) and `UNIQUE (workspace_id, instance_key)` | Allows negative prices/quantities, duplicate scene instance keys, or fake `'paid'` status strings in DB. | Added explicit SQL `CHECK` and `UNIQUE` constraints in corrected Section 2. | **Yes (doc corrected)** |
| `DB-011` | **LOW** | `docs/IMPLEMENTATION_PLAN.md:72,74,75` (original) | Missing `is_published` flag on `guides`/`workspace_presets`/`products` and partial unique index for one default variant per product | Draft content could leak publicly; multiple default variants break UI/recommendation determinism. | Added `is_published` columns + partial unique index `WHERE is_default = true`. | **Yes (doc corrected)** |
| `DB-012` | **INFORMATIONAL** | `docs/PREREQUISITE_AUDIT.md:35` | Docker Desktop daemon not running during audit; `C:` has 28.88 GB free | Local PostgreSQL/RLS verification tests cannot be executed until Docker is started or a hosted Supabase Free project is linked. | Document reproducible test matrix below; keep dual-mode `local` adapter for dev without Docker. | Open (env) |
| `DB-013` | **HIGH** | `docs/IMPLEMENTATION_PLAN.md` (`orders` deletion) | `ON DELETE SET NULL` sets `orders.owner_id = NULL` without setting `is_user_deleted = TRUE`, causing `CHECK (owner_id IS NOT NULL OR guest_order_secret_hash IS NOT NULL OR is_user_deleted = TRUE)` to throw `23514` and abort user deletion | Deleting an authenticated user who has historical orders would fail! | Add `BEFORE DELETE ON auth.users` trigger `public.handle_user_deleted()` (`SECURITY DEFINER SET search_path = ''`) setting `owner_id = NULL`, `is_user_deleted = TRUE`, and scrubbing contact/street PII before RI trigger runs; add `CHECK (NOT (is_user_deleted = TRUE AND owner_id IS NOT NULL))`. | **Yes (doc corrected)** |
| `DB-014` | **MEDIUM** | `docs/IMPLEMENTATION_PLAN.md` (`workspaces.profile_id`) | Single-column FK `workspaces.profile_id -> workspace_profiles.id` only checked profile existence, relying purely on RLS for owner equality | Privileged writes (`service_role`/migrations) could link User B's `workspace_profile` to User A's `workspace`. | Add `UNIQUE (id, owner_id)` on `workspace_profiles` and PG 15+ composite FK `(profile_id, owner_id) -> workspace_profiles(id, owner_id) ON DELETE SET NULL (profile_id)` on `workspaces` (retain RLS `WITH CHECK` as defense-in-depth). | **Yes (doc corrected)** |
| `DB-015` | **HIGH** | `docs/IMPLEMENTATION_PLAN.md` (`order_items` variant FK) | Separate FKs on `order_items.product_id` and `order_items.variant_id` allowed pairing Product A with Product B's variant; `MATCH SIMPLE` skips composite FK if `product_id IS NULL`; separate single-column delete triggers risk mid-statement `CHECK` race | Corrupt historical product/variant pair possible on server writes or migrations; deleting a product could race `CHECK (variant_id IS NULL OR product_id IS NOT NULL)`. | Remove redundant standalone `variant_id` FK; add PG 15+ composite FK `(product_id, variant_id) -> product_variants(product_id, id) ON DELETE SET NULL (variant_id)`, `CHECK (variant_id IS NULL OR product_id IS NOT NULL)`, and `BEFORE DELETE ON public.products` trigger atomically setting both columns `NULL` while preserving all snapshot columns. | **Yes (doc corrected)** |

---

## 6. Reference Hardened SQL Snippets (For Milestone 0 Migration Files)

> Proposed SQL only — **NOT written to `supabase/migrations/` and NOT executed yet**.

```sql
-- Example 1: Child table parent-ownership RLS (workspace_items — NO owner_id column)
REVOKE ALL ON TABLE public.workspace_items FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.workspace_items TO authenticated;
ALTER TABLE public.workspace_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_items FORCE ROW LEVEL SECURITY;

CREATE POLICY workspace_items_select_own ON public.workspace_items
  FOR SELECT TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.workspaces w
    WHERE w.id = workspace_items.workspace_id
      AND w.owner_id = (SELECT auth.uid())
  ));

CREATE POLICY workspace_items_insert_own ON public.workspace_items
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.workspaces w
    WHERE w.id = workspace_items.workspace_id
      AND w.owner_id = (SELECT auth.uid())
  ));

CREATE POLICY workspace_items_update_own ON public.workspace_items
  FOR UPDATE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.workspaces w
    WHERE w.id = workspace_items.workspace_id
      AND w.owner_id = (SELECT auth.uid())
  ))
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.workspaces w
    WHERE w.id = workspace_items.workspace_id
      AND w.owner_id = (SELECT auth.uid())
  ));

CREATE POLICY workspace_items_delete_own ON public.workspace_items
  FOR DELETE TO authenticated
  USING (EXISTS (
    SELECT 1 FROM public.workspaces w
    WHERE w.id = workspace_items.workspace_id
      AND w.owner_id = (SELECT auth.uid())
  ));

-- Example 2: Hardened SECURITY DEFINER share RPC (replaces broad is_public_readonly policy)
CREATE OR REPLACE FUNCTION public.get_shared_workspace_by_token(p_token_hash text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  v_result jsonb;
BEGIN
  IF p_token_hash IS NULL OR char_length(p_token_hash) <> 64 THEN
    RETURN NULL;
  END IF;
  SELECT jsonb_build_object(
    'id', w.id,
    'name', w.name,
    'theme_key', w.theme_key,
    'handedness', w.handedness,
    'camera_state', w.camera_state,
    'schema_version', w.schema_version,
    'items', COALESCE((
      SELECT jsonb_agg(jsonb_build_object(
        'instance_key', wi.instance_key,
        'product_id', wi.product_id,
        'variant_id', wi.variant_id,
        'pos_x', wi.pos_x, 'pos_y', wi.pos_y, 'pos_z', wi.pos_z,
        'rot_x', wi.rot_x, 'rot_y', wi.rot_y, 'rot_z', wi.rot_z,
        'scale_uniform', wi.scale_uniform
      ))
      FROM public.workspace_items wi WHERE wi.workspace_id = w.id
    ), '[]'::jsonb)
  ) INTO v_result
  FROM public.workspaces w
  WHERE w.share_token_hash = p_token_hash
    AND w.is_public_readonly = true
    AND (w.share_expires_at IS NULL OR w.share_expires_at > now());
  RETURN v_result;
END;
$$;
REVOKE ALL ON FUNCTION public.get_shared_workspace_by_token(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_shared_workspace_by_token(text) TO anon, authenticated;

-- Example 3: DB-013 — Account deletion BEFORE DELETE trigger on auth.users
CREATE OR REPLACE FUNCTION public.handle_user_deleted()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.orders
  SET
    owner_id = NULL,
    is_user_deleted = TRUE,
    delivery_name = 'Deleted User',
    delivery_email = 'deleted@redacted.local',
    delivery_phone = 'REDACTED',
    delivery_address_line1 = 'REDACTED',
    delivery_address_line2 = NULL,
    notes = NULL
  WHERE owner_id = OLD.id;
  RETURN OLD;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_user_deleted() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_auth_users_before_delete_orders
  BEFORE DELETE ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_user_deleted();

-- Example 4: DB-014 — Composite owner FK on workspaces (PG 15+)
-- On workspace_profiles: UNIQUE (id, owner_id)
-- On workspaces:
CONSTRAINT fk_workspaces_profile_owner
  FOREIGN KEY (profile_id, owner_id)
  REFERENCES public.workspace_profiles (id, owner_id)
  ON DELETE SET NULL (profile_id)

-- Example 5: DB-015 — Composite variant FK + atomic product-delete detach on order_items (PG 15+)
-- On order_items:
CHECK (variant_id IS NULL OR product_id IS NOT NULL),
CONSTRAINT fk_order_items_product
  FOREIGN KEY (product_id) REFERENCES public.products (id) ON DELETE SET NULL,
CONSTRAINT fk_order_items_product_variant
  FOREIGN KEY (product_id, variant_id)
  REFERENCES public.product_variants (product_id, id)
  ON DELETE SET NULL (variant_id)

CREATE OR REPLACE FUNCTION public.detach_order_items_on_product_delete()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE public.order_items
  SET product_id = NULL, variant_id = NULL
  WHERE product_id = OLD.id;
  RETURN OLD;
END;
$$;
REVOKE ALL ON FUNCTION public.detach_order_items_on_product_delete() FROM PUBLIC, anon, authenticated;

CREATE TRIGGER trg_products_before_delete_order_items
  BEFORE DELETE ON public.products
  FOR EACH ROW
  EXECUTE FUNCTION public.detach_order_items_on_product_delete();
```

---

## 7. Database Security Test Matrix

Because Docker is stopped and no SQL migrations exist yet, **every test below is `NOT EXECUTED` / `NOT IMPLEMENTED`**. Once Milestone 0 creates `supabase/migrations/`, execute with `pgTAP` or `psql` under `SET LOCAL ROLE anon|authenticated` and `request.jwt.claims`.

| ID | Scenario | Role | Operation | Expected Result | Status |
| --- | --- | --- | --- | --- | --- |
| `SEC-01` | User A reads their workspace | `authenticated` (A) | `SELECT * FROM workspaces WHERE id = ws_A` | 1 row returned | `NOT EXECUTED` |
| `SEC-02` | User A reads User B's workspace | `authenticated` (A) | `SELECT * FROM workspaces WHERE id = ws_B` | 0 rows returned | `NOT EXECUTED` |
| `SEC-03` | User A updates User B's workspace | `authenticated` (A) | `UPDATE workspaces SET name='x' WHERE id = ws_B` | 0 rows affected | `NOT EXECUTED` |
| `SEC-04` | User A deletes User B's workspace | `authenticated` (A) | `DELETE FROM workspaces WHERE id = ws_B` | 0 rows affected | `NOT EXECUTED` |
| `SEC-05` | User A inserts item into own workspace | `authenticated` (A) | `INSERT INTO workspace_items (workspace_id, ...)` (`ws_A`) | Succeeds | `NOT EXECUTED` |
| `SEC-06` | User A inserts item into User B's workspace | `authenticated` (A) | `INSERT INTO workspace_items (workspace_id, ...)` (`ws_B`) | Denied (RLS error) | `NOT EXECUTED` |
| `SEC-07` | User A reparents own item into User B's workspace | `authenticated` (A) | `UPDATE workspace_items SET workspace_id = ws_B WHERE id = item_A` | Denied (RLS `WITH CHECK`) | `NOT EXECUTED` |
| `SEC-08` | User A reads User B's cart items | `authenticated` (A) | `SELECT * FROM cart_items WHERE cart_id = cart_B` | 0 rows returned | `NOT EXECUTED` |
| `SEC-09` | User A inserts into User B's cart | `authenticated` (A) | `INSERT INTO cart_items (cart_id, ...)` (`cart_B`) | Denied (RLS error) | `NOT EXECUTED` |
| `SEC-10` | User A reads User B's order | `authenticated` (A) | `SELECT * FROM orders WHERE id = order_B` | 0 rows returned | `NOT EXECUTED` |
| `SEC-11` | User A attaches item to User B's order | `authenticated` (A) | `INSERT INTO order_items (order_id, ...)` (`order_B`) | Denied (privilege/RLS) | `NOT EXECUTED` |
| `SEC-12` | User A forges order total / `payment_status='paid'` | `authenticated` (A) | `INSERT INTO orders` / `UPDATE orders` | Denied (no client write grant) | `NOT EXECUTED` |
| `SEC-13` | Anonymous reads public published products | `anon` | `SELECT * FROM products WHERE is_published = true` | Rows returned | `NOT EXECUTED` |
| `SEC-14` | Anonymous reads unpublished draft products | `anon` | `SELECT * FROM products WHERE is_published = false` | 0 rows returned | `NOT EXECUTED` |
| `SEC-15` | Anonymous modifies product price | `anon` | `UPDATE products SET price_paise = 1` | Denied (privilege error) | `NOT EXECUTED` |
| `SEC-16` | Anonymous enumerates shared workspaces | `anon` | `SELECT * FROM workspaces WHERE is_public_readonly = true` | Denied (privilege error) | `NOT EXECUTED` |
| `SEC-17` | User modifies privileged/PK `profiles` field | `authenticated` (A) | `UPDATE profiles SET id = uid_B` | Denied (column grant error) | `NOT EXECUTED` |
| `SEC-18` | User links own workspace to User B's `workspace_profile` | `authenticated` (A) | `INSERT INTO workspaces (profile_id = wp_B)` | Denied (`WITH CHECK` fails) | `NOT EXECUTED` |
| `SEC-19` | Pair Product A with Product B's `variant_id` | `service_role` / `authenticated` | `INSERT INTO cart_items (product_id=A, variant_id=var_B)` | Denied (composite FK violation) | `NOT EXECUTED` |
| `SEC-20` | Delete product referenced by historical order | `service_role` | `DELETE FROM products WHERE id = P` (no cart/ws refs) | `order_items.product_id` becomes `NULL`, snapshot intact | `NOT EXECUTED` |
| `SEC-21` | Delete order with existing `order_items` | `service_role` | `DELETE FROM orders WHERE id = order_A` | Denied (`ON DELETE RESTRICT`) | `NOT EXECUTED` |
| `SEC-22` | Guest-to-account merge injects foreign `owner_id` / invalid `product_id` | Server API (`/api/workspaces/merge`) | `POST` crafted payload | Server overrides `owner_id = auth.uid()` & rejects invalid IDs | `NOT IMPLEMENTED` |
| `SEC-23` | Duplicate `(cart_id, product_id, variant_id)` | `authenticated` (A) | Duplicate `INSERT` | Denied (`UNIQUE` constraint) | `NOT EXECUTED` |
| `SEC-24` | Negative price / invalid `total_paise` / qty `0` or `100` | `service_role` | `INSERT` invalid row | Denied (`CHECK` constraint) | `NOT EXECUTED` |
| `SEC-25` | Delete authenticated user with existing non-guest order | `service_role` / Supabase Admin | `DELETE FROM auth.users WHERE id = uid_A` | Succeeds (no `23514`); `owner_id IS NULL`, `is_user_deleted = TRUE`, PII scrubbed, `order_items` snapshots intact | `NOT EXECUTED` |
| `SEC-26` | Insert orphan order (`owner_id=NULL`, `guest_order_secret_hash=NULL`, `is_user_deleted=FALSE`) or invalid (`owner_id=uid_A`, `is_user_deleted=TRUE`) | `service_role` | `INSERT INTO orders ...` | Denied (`23514 check_violation`) | `NOT EXECUTED` |
| `SEC-27` | Attach User B's `workspace_profile` to User A's `workspace` | `service_role` AND `authenticated` (A) | `INSERT/UPDATE workspaces (owner_id=uid_A, profile_id=wp_B)` | Denied (`23503` composite FK violation for `service_role`; RLS for `authenticated`) | `NOT EXECUTED` |
| `SEC-28` | Delete User A's `workspace_profile` referenced by User A's `workspace` | `authenticated` (A) | `DELETE FROM workspace_profiles WHERE id = wp_A` | Succeeds; `workspaces.profile_id` becomes `NULL`, `workspaces.owner_id` stays `uid_A` | `NOT EXECUTED` |
| `SEC-29` | Pair Product A with Product B's `variant_id` or insert `(product_id=NULL, variant_id=var_B)` in `order_items` | `service_role` | `INSERT INTO order_items ...` | Denied (`23503` composite FK for mismatch; `23514` CHECK for NULL product w/ variant) | `NOT EXECUTED` |
| `SEC-30` | Delete single `product_variants` row referenced by `order_items` | `service_role` | `DELETE FROM product_variants WHERE id = var_A` | Succeeds; `order_items.variant_id` becomes `NULL`, `product_id` stays `prod_A`, `variant_name_snapshot` intact | `NOT EXECUTED` |

### Reproducible Execution Instructions (Post-Implementation)
```powershell
# After Docker Desktop is started & supabase/migrations/*.sql are implemented:
cd "c:\Users\sv computers\Desktop\auspify\deskora"
supabase start
supabase db reset
supabase test db   # Runs pgTAP / RLS test suite under supabase/tests/
```

---

## 8. Five-Stage Readiness Check

| Stage | Supported by Corrected Schema? | Notes |
| --- | --- | --- |
| 1. Discover | Yes | `workspace_profiles` stores roles, space, existing gear, INR budget & prefs (non-medical notice) |
| 2. Recommend | Yes | `workspace_presets`, `products` tags (`roles_tags`, `style_tags`, `lighting_tags`, `essential_for_roles`) |
| 3. Design (3D Studio) | Yes | `product_assets` (metric dims, `model_key`, `placement_zone`, `supported_finishes`), `workspaces`, `workspace_items` |
| 4. Shop | Yes | `products`, `product_variants` (composite FK), `carts`/`cart_items`, `orders`/`order_items` (paise snapshots, demo checkout) |
| 5. Save & Share | Yes | Owner-scoped `workspaces`, hashed read-only `share_token_hash` RPC, local-only guest saves + validated merge API |

---

## 9. Exact Changes Made During This Audit

1. **Updated [`docs/IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md) Section 2** — Fixed uniform `UUID` IDs, added composite FKs on `(product_id, variant_id)`, added explicit `ON DELETE` rules (including `RESTRICT` on `order_items -> orders` & `SET NULL` on `order_items -> products`), removed blanket `auth.uid() = owner_id` on child/profile tables, replaced broad `is_public_readonly` policy with hashed `share_token_hash` server/RPC lookup, added `CHECK` constraints, `is_published`, `FORCE RLS`, `REVOKE`/`GRANT`, column-level `profiles` grant, XOR guest cart constraint, and `owner_id` check on `workspaces.profile_id`.
2. **Updated [`docs/IMPLEMENTATION_PLAN.md`](IMPLEMENTATION_PLAN.md) Section 3** — Clarified `HttpOnly` SHA-256 guest cookies, server-side checkout/cancel enforcement, foreign `profile_id` rejection, and `/api/workspaces/merge` server validation.
3. **Created `docs/DATABASE_SECURITY_AUDIT.md`** — This complete audit report.
4. **Unchanged:** No dependencies installed, no `.sql` migrations created, no `src/` code written, no database modified.

---

## 10. Remaining Actions (Pre-Production)

1. Implement `supabase/migrations/0001_catalog.sql` through `0004_rls_indexes_functions.sql` and `supabase/seed.sql` during Milestone 0 (`T0-03`).
2. Add server-side `DESKORA_DATA_MODE=supabase` guard preventing silent fallback to local storage in production.
3. Never expose `SUPABASE_SERVICE_ROLE_KEY` in any `NEXT_PUBLIC_*` variable or client bundle.
4. Start Docker Desktop (or link a Supabase Free Cloud project) and execute all 30 tests (`SEC-01`–`SEC-30`) via `supabase test db` before declaring production database security verified.

---

## 11. Final Readiness Decision

### **`READY AFTER CORRECTIONS`**

**Evidence-based rationale:**
- All **3 final integrity issues** (`DB-013` orders account-deletion `CHECK` vs. `ON DELETE SET NULL`, `DB-014` `workspaces.profile_id` composite owner FK, `DB-015` `order_items` composite `(product_id, variant_id)` FK + atomic product-delete trigger) have been resolved at the **PostgreSQL 15+/17 engine level** in both `docs/IMPLEMENTATION_PLAN.md` and `docs/DATABASE_SECURITY_AUDIT.md`, alongside all prior `DB-001`–`DB-011` fixes.
- **No remaining design defects** exist across all 14 tables, UUID consistency, composite FKs, RLS policies, `USING`/`WITH CHECK`, least-privilege grants, `FORCE RLS`, `SECURITY DEFINER` `search_path`, guest/auth boundaries, or historical order snapshots.
- Still marked **`READY AFTER CORRECTIONS`** (with respect to live deployment) solely because **`DB-003` (actual `.sql` migrations, `supabase/config.toml`, and TypeScript DB/auth layer) are `NOT IMPLEMENTED`** and **all 30 security tests (`SEC-01`–`SEC-30`) are `NOT EXECUTED`** (Docker daemon stopped). Design is fully cleared to begin Milestone 0–5 implementation upon explicit owner approval.
