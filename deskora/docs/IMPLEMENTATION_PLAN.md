# DESKORA — Implementation Plan (`docs/IMPLEMENTATION_PLAN.md`)

- **Plan date:** 2026-12-19
- **Workspace:** `c:\Users\sv computers\Desktop\auspify\deskora`
- **Prerequisite Audit:** [`docs/PREREQUISITE_AUDIT.md`](PREREQUISITE_AUDIT.md)
- **Asset Policy:** [`docs/ASSET_LICENSES.md`](ASSET_LICENSES.md)
- **Status:** **AWAITING EXPLICIT OWNER APPROVAL — STOP GATE ACTIVE**

> [!CAUTION]
> **STOP CONDITION:** No application code, `package.json`, `src/`, migrations, or dependency installations will be executed until the owner explicitly reviews and approves this plan and resolves the open decisions in Section 14.

---

## 1. Architecture Diagram

```mermaid
flowchart TD
  subgraph Client["Browser Client (Next.js App Router + React 19)"]
    UI["Storefront, Guides & Inspiration (SSR/RSC)"]
    Discover["Stage 1: Discover Wizard (RHF + Zod + localStorage draft)"]
    Recommend["Stage 2: Recommendations UI (deterministic TS engine)"]
    Studio["Stage 3: DESKORA Studio (R3F v9 + Drei v10 + Zustand)"]
    Fallback2D["Non-3D WebGL Fallback Builder"]
    CartClient["Stage 4: Cart & Demo Checkout UI"]
    SaveClient["Stage 5: Guest localStorage / Saved Library"]
  end

  subgraph Server["Next.js Server (Route Handlers + Server Actions)"]
    CatalogSvc["Catalog Service (Search / Filter / Sort)"]
    RecEngine["Shared Recommendation Engine (Pure TS)"]
    PricingSvc["Server Pricing Engine (integer paise)"]
    OrderSvc["Checkout & Order Service (Zod + snapshot)"]
    WorkspaceSvc["Workspace CRUD + Schema Migration"]
    AuthMiddleware["Session / Ownership Guard"]
  end

  subgraph Data["Dual-Mode Data Adapter (src/lib/db/)"]
    RepoInterface["Repository Interfaces (explicit DESKORA_DATA_MODE)"]
    SupabaseAdapter["Supabase Adapter (PostgreSQL + Auth + RLS)"]
    LocalAdapter["Local Adapter (.data/ JSON store — dev/demo only)"]
  end

  UI --> CatalogSvc
  Discover --> RecEngine
  Recommend --> RecEngine
  Recommend --> Studio
  Studio -. "WebGL unavailable / lost" .-> Fallback2D
  Studio --> WorkspaceSvc
  Studio --> CartClient
  Fallback2D --> CartClient
  CartClient --> PricingSvc
  CartClient --> OrderSvc
  SaveClient --> WorkspaceSvc
  CatalogSvc --> RepoInterface
  PricingSvc --> RepoInterface
  OrderSvc --> AuthMiddleware --> RepoInterface
  WorkspaceSvc --> AuthMiddleware --> RepoInterface
  RepoInterface -->|"supabase"| SupabaseAdapter
  RepoInterface -->|"local"| LocalAdapter
```

---

## 2. Database Schema & Migration Sequence (Hardened per `DATABASE_SECURITY_AUDIT.md`)

- **ID Strategy (strictly uniform):** **Every** primary key and foreign key in PostgreSQL uses **`UUID`** (`DEFAULT gen_random_uuid()` for dynamic rows; deterministic fixed UUIDs in `seed.sql` for catalog reproducibility). Human-readable `slug` and `sku` columns remain `TEXT UNIQUE NOT NULL`. Auth references use `UUID REFERENCES auth.users(id)`. Never mix `TEXT` FKs with `UUID` PKs.
- **Currency:** Integer minor units (**paise**, `BIGINT` or `INTEGER` `CHECK >= 0`; `₹1,000.00 = 100000`).
- **Least-Privilege Grants & RLS:** Every table executes `REVOKE ALL ON TABLE ... FROM PUBLIC, anon, authenticated;`, `ENABLE ROW LEVEL SECURITY`, and `FORCE ROW LEVEL SECURITY`, followed by minimal explicit grants. Child tables (`workspace_items`, `cart_items`, `order_items`) **do not** carry an `owner_id` column — ownership is strictly verified via `EXISTS` subquery against their parent table with both `USING` and `WITH CHECK`.
- **Full security audit & reference SQL:** See [`docs/DATABASE_SECURITY_AUDIT.md`](DATABASE_SECURITY_AUDIT.md).

### Migration Sequence (`supabase/migrations/`)
1. **`0001_catalog.sql`** — Public read-only catalog tables (`UUID` PKs, composite variant FK support, indexes):
   - `product_categories` (`id UUID PK`, `slug TEXT UNIQUE NOT NULL`, `name TEXT NOT NULL`, `description TEXT NOT NULL`, `sort_order INT NOT NULL DEFAULT 0`, `image_url TEXT`, `seo_title TEXT`, `seo_description TEXT`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`)
   - `products` (`id UUID PK`, `slug TEXT UNIQUE NOT NULL`, `sku TEXT UNIQUE NOT NULL`, `category_id UUID NOT NULL REFERENCES product_categories(id) ON DELETE RESTRICT`, `name TEXT NOT NULL`, `short_description TEXT NOT NULL`, `description TEXT NOT NULL`, `price_paise INT NOT NULL CHECK (price_paise >= 0)`, `stock_status TEXT NOT NULL CHECK (stock_status IN ('in_stock','low_stock','out_of_stock','preorder'))`, `stock_qty INT NOT NULL DEFAULT 0 CHECK (stock_qty >= 0)`, `width_cm NUMERIC(6,2) CHECK (width_cm > 0)`, `depth_cm NUMERIC(6,2) CHECK (depth_cm > 0)`, `height_cm NUMERIC(6,2) CHECK (height_cm > 0)`, `weight_kg NUMERIC(6,2) CHECK (weight_kg >= 0)`, `specs_json JSONB NOT NULL DEFAULT '{}'::jsonb`, `compatibility_tags TEXT[] NOT NULL DEFAULT '{}'`, `roles_tags TEXT[] NOT NULL DEFAULT '{}'`, `style_tags TEXT[] NOT NULL DEFAULT '{}'`, `lighting_tags TEXT[] NOT NULL DEFAULT '{}'`, `essential_for_roles TEXT[] NOT NULL DEFAULT '{}'`, `is_published BOOLEAN NOT NULL DEFAULT TRUE`, `is_sample_data BOOLEAN NOT NULL DEFAULT TRUE`, `seo_title TEXT`, `seo_description TEXT`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`)
   - `product_variants` (`id UUID PK`, `product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE`, `sku TEXT UNIQUE NOT NULL`, `name TEXT NOT NULL`, `finish_key TEXT NOT NULL`, `color_hex TEXT NOT NULL CHECK (color_hex ~ '^#[0-9A-Fa-f]{6}$')`, `price_delta_paise INT NOT NULL DEFAULT 0`, `stock_status TEXT NOT NULL CHECK (stock_status IN ('in_stock','low_stock','out_of_stock','preorder'))`, `stock_qty INT NOT NULL DEFAULT 0 CHECK (stock_qty >= 0)`, `is_default BOOLEAN NOT NULL DEFAULT FALSE`, `UNIQUE (product_id, id)`, partial unique index `WHERE is_default = true` ensuring max one default variant per product)
   - `product_assets` (`id UUID PK`, `product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE`, `asset_type TEXT NOT NULL CHECK (asset_type IN ('image','procedural','glb'))`, `is_primary BOOLEAN NOT NULL DEFAULT FALSE`, `model_key TEXT`, `model_url TEXT`, `thumbnail_url TEXT`, `gallery_urls TEXT[] NOT NULL DEFAULT '{}'`, `width_m NUMERIC(6,3) CHECK (width_m > 0)`, `depth_m NUMERIC(6,3) CHECK (depth_m > 0)`, `height_m NUMERIC(6,3) CHECK (height_m > 0)`, `default_pos JSONB NOT NULL DEFAULT '[0,0,0]'::jsonb`, `default_rot JSONB NOT NULL DEFAULT '[0,0,0]'::jsonb`, `placement_zone TEXT NOT NULL CHECK (placement_zone IN ('floor','desk','desk-edge','wall','monitor','under-desk','stand'))`, `supported_finishes TEXT[] NOT NULL DEFAULT '{}'`, `model_version INT NOT NULL DEFAULT 1 CHECK (model_version >= 1)`)
   - `workspace_presets` (`id UUID PK`, `slug TEXT UNIQUE NOT NULL`, `role_key TEXT NOT NULL`, `name TEXT NOT NULL`, `description TEXT NOT NULL`, `intended_use TEXT NOT NULL`, `space_tier TEXT NOT NULL`, `theme_key TEXT NOT NULL CHECK (theme_key IN ('minimal','modern','warm-wood','dark-studio'))`, `handedness_default TEXT NOT NULL CHECK (handedness_default IN ('right-handed','left-handed','neutral'))`, `items_json JSONB NOT NULL DEFAULT '[]'::jsonb`, `estimated_min_paise INT NOT NULL CHECK (estimated_min_paise >= 0)`, `estimated_max_paise INT NOT NULL CHECK (estimated_max_paise >= estimated_min_paise)`, `thumbnail_url TEXT`, `is_published BOOLEAN NOT NULL DEFAULT TRUE`)
   - `guides` (`id UUID PK`, `slug TEXT UNIQUE NOT NULL`, `title TEXT NOT NULL`, `direct_answer TEXT NOT NULL`, `body_sections JSONB NOT NULL DEFAULT '[]'::jsonb`, `author_name TEXT NOT NULL`, `editor_name TEXT NOT NULL`, `assumptions_limitations TEXT NOT NULL`, `related_product_slugs TEXT[] NOT NULL DEFAULT '{}'`, `is_published BOOLEAN NOT NULL DEFAULT TRUE`, `seo_title TEXT`, `seo_description TEXT`, `published_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`)
2. **`0002_users_workspaces.sql`** — Authenticated user tables + strict `UUID` ownership FKs (guest workspaces remain **local-only** in browser `localStorage` until sign-in merge):
   - `profiles` (`id UUID PK REFERENCES auth.users(id) ON DELETE CASCADE`, `display_name TEXT`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`) — auto-created via `SECURITY DEFINER` trigger (`SET search_path = ''`); **no client-editable role/admin columns**; column-level `GRANT UPDATE (display_name)`.
   - `workspace_profiles` (`id UUID PK`, `owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`, `roles TEXT[] NOT NULL DEFAULT '{}'`, `purpose TEXT NOT NULL`, `area_tier TEXT NOT NULL`, `room_width_cm NUMERIC(6,2)`, `room_depth_cm NUMERIC(6,2)`, `desk_width_cm NUMERIC(6,2)`, `desk_depth_cm NUMERIC(6,2)`, `room_type TEXT NOT NULL`, `existing_desk BOOLEAN NOT NULL DEFAULT FALSE`, `existing_equipment TEXT[] NOT NULL DEFAULT '{}'`, `custom_equipment TEXT[] NOT NULL DEFAULT '{}'`, `accessibility_notes TEXT` *(non-medical UI preference text only)*, `budget_tier TEXT NOT NULL`, `budget_max_paise INT CHECK (budget_max_paise IS NULL OR budget_max_paise >= 0)`, `display_pref TEXT NOT NULL`, `desk_size_pref TEXT NOT NULL`, `handedness TEXT NOT NULL CHECK (handedness IN ('right-handed','left-handed','neutral'))`, `style_pref TEXT NOT NULL`, `lighting_pref TEXT NOT NULL`, `storage_pref TEXT NOT NULL`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `UNIQUE (id, owner_id)`)
   - `workspaces` (`id UUID PK`, `owner_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE`, `profile_id UUID NULL`, `name TEXT NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120)`, `theme_key TEXT NOT NULL CHECK (theme_key IN ('minimal','modern','warm-wood','dark-studio'))`, `handedness TEXT NOT NULL CHECK (handedness IN ('right-handed','left-handed','neutral'))`, `camera_state JSONB`, `thumbnail_url TEXT`, `share_token_hash TEXT UNIQUE NULL`, `share_expires_at TIMESTAMPTZ NULL`, `is_public_readonly BOOLEAN NOT NULL DEFAULT FALSE`, `schema_version INT NOT NULL DEFAULT 1 CHECK (schema_version >= 1)`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`, **PG 15+ composite FK** `FOREIGN KEY (profile_id, owner_id) REFERENCES public.workspace_profiles(id, owner_id) ON DELETE SET NULL (profile_id)` — guarantees matching owner at DB engine level and clears **only** `profile_id` on profile deletion)
   - `workspace_items` (`id UUID PK`, `workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE`, `product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT`, `variant_id UUID NULL`, `instance_key TEXT NOT NULL`, `pos_x DOUBLE PRECISION NOT NULL DEFAULT 0`, `pos_y DOUBLE PRECISION NOT NULL DEFAULT 0`, `pos_z DOUBLE PRECISION NOT NULL DEFAULT 0`, `rot_x DOUBLE PRECISION NOT NULL DEFAULT 0`, `rot_y DOUBLE PRECISION NOT NULL DEFAULT 0`, `rot_z DOUBLE PRECISION NOT NULL DEFAULT 0`, `scale_uniform DOUBLE PRECISION NOT NULL DEFAULT 1 CHECK (scale_uniform > 0 AND scale_uniform <= 5)`, `custom_label TEXT`, `locked BOOLEAN NOT NULL DEFAULT FALSE`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `UNIQUE (workspace_id, instance_key)`, **composite FK** `FOREIGN KEY (product_id, variant_id) REFERENCES product_variants(product_id, id) ON DELETE RESTRICT` when `variant_id IS NOT NULL`) — **no `owner_id` column**; ownership verified via parent `workspaces`.
3. **`0003_commerce.sql`** — Carts & Orders with immutable snapshots & strict server-side control:
   - `carts` (`id UUID PK`, `owner_id UUID NULL REFERENCES auth.users(id) ON DELETE CASCADE`, `guest_token_hash TEXT UNIQUE NULL`, `expires_at TIMESTAMPTZ NULL`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `CHECK ((owner_id IS NOT NULL) <> (guest_token_hash IS NOT NULL))`, `CHECK (guest_token_hash IS NULL OR expires_at IS NOT NULL)`)
   - `cart_items` (`id UUID PK`, `cart_id UUID NOT NULL REFERENCES carts(id) ON DELETE CASCADE`, `product_id UUID NOT NULL REFERENCES products(id) ON DELETE RESTRICT`, `variant_id UUID NOT NULL`, `quantity INT NOT NULL CHECK (quantity BETWEEN 1 AND 99)`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `UNIQUE (cart_id, product_id, variant_id)`, **composite FK** `FOREIGN KEY (product_id, variant_id) REFERENCES product_variants(product_id, id) ON DELETE RESTRICT`) — **no `owner_id` column**; ownership verified via parent `carts`.
   - `orders` (`id UUID PK`, `order_ref TEXT UNIQUE NOT NULL`, `owner_id UUID NULL REFERENCES auth.users(id) ON DELETE SET NULL`, `is_user_deleted BOOLEAN NOT NULL DEFAULT FALSE`, `guest_order_secret_hash TEXT NULL`, `guest_token_expires_at TIMESTAMPTZ NULL`, `status TEXT NOT NULL DEFAULT 'placed' CHECK (status IN ('placed','processing','shipped','delivered','cancelled'))`, `is_demo_order BOOLEAN NOT NULL DEFAULT TRUE`, `payment_status TEXT NOT NULL DEFAULT 'demo_not_collected' CHECK (payment_status = 'demo_not_collected')`, `subtotal_paise INT NOT NULL CHECK (subtotal_paise >= 0)`, `shipping_paise INT NOT NULL CHECK (shipping_paise >= 0)`, `tax_paise INT NOT NULL CHECK (tax_paise >= 0)`, `total_paise INT NOT NULL CHECK (total_paise = subtotal_paise + shipping_paise + tax_paise)`, `currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency = 'INR')`, `delivery_name TEXT NOT NULL`, `delivery_email TEXT NOT NULL`, `delivery_phone TEXT NOT NULL`, `delivery_address_line1 TEXT NOT NULL`, `delivery_address_line2 TEXT`, `delivery_city TEXT NOT NULL`, `delivery_state TEXT NOT NULL`, `delivery_postal_code TEXT NOT NULL`, `notes TEXT`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `updated_at TIMESTAMPTZ NOT NULL DEFAULT now()`, `CHECK (owner_id IS NOT NULL OR guest_order_secret_hash IS NOT NULL OR is_user_deleted = TRUE)`, `CHECK (NOT (is_user_deleted = TRUE AND owner_id IS NOT NULL))`) — **client `SELECT` only**; `BEFORE DELETE ON auth.users` trigger (`public.handle_user_deleted()`) atomically sets `owner_id = NULL`, `is_user_deleted = TRUE`, and scrubs contact/street PII **before** FK `SET NULL` triggers run so account deletion never fails `CHECK` violations while preserving accounting snapshots.
   - `order_items` (`id UUID PK`, `order_id UUID NOT NULL REFERENCES orders(id) ON DELETE RESTRICT`, `product_id UUID NULL REFERENCES products(id) ON DELETE SET NULL`, `variant_id UUID NULL`, `product_name_snapshot TEXT NOT NULL`, `variant_name_snapshot TEXT`, `sku_snapshot TEXT NOT NULL`, `unit_price_paise_snapshot INT NOT NULL CHECK (unit_price_paise_snapshot >= 0)`, `quantity INT NOT NULL CHECK (quantity BETWEEN 1 AND 99)`, `line_total_paise INT NOT NULL CHECK (line_total_paise = unit_price_paise_snapshot * quantity)`, `CHECK (variant_id IS NULL OR product_id IS NOT NULL)`, **PG 15+ composite FK** `FOREIGN KEY (product_id, variant_id) REFERENCES public.product_variants(product_id, id) ON DELETE SET NULL (variant_id)` — redundant standalone `variant_id` FK removed; `BEFORE DELETE ON public.products` trigger atomically nulls both `product_id` and `variant_id` on `order_items` to avoid single-column trigger-order `CHECK` races while keeping all snapshots immutable) — **no `owner_id` column**; client `SELECT` only via parent `orders`.
4. **`0004_rls_indexes_functions.sql`** — Indexes on all FK/filter columns, `set_updated_at()` trigger, `handle_new_user()` profile trigger (`SECURITY DEFINER`, `SET search_path = ''`), `handle_user_deleted()` account-deletion anonymization trigger (`BEFORE DELETE ON auth.users`, `SECURITY DEFINER`, `SET search_path = ''`), `detach_order_items_on_product_delete()` trigger (`BEFORE DELETE ON public.products`, `SECURITY DEFINER`, `SET search_path = ''`), least-privilege `REVOKE`/`GRANT`, `ENABLE` + `FORCE ROW LEVEL SECURITY` on every table:
   - **Catalog (`product_categories`, `products`, `product_variants`, `product_assets`, `workspace_presets`, `guides`):** `anon` & `authenticated` get `SELECT` ONLY (filtered by `is_published = TRUE` on `products`, `workspace_presets`, `guides`). Zero client writes.
   - **`profiles`:** `SELECT` where `id = (SELECT auth.uid())`; `UPDATE (display_name)` only where `id = (SELECT auth.uid())`. No client `INSERT`/`DELETE`.
   - **`workspace_profiles`:** `SELECT`/`INSERT`/`UPDATE`/`DELETE` where `owner_id = (SELECT auth.uid())` (`WITH CHECK` on `INSERT`/`UPDATE`).
   - **`workspaces`:** `SELECT`/`INSERT`/`UPDATE`/`DELETE` strictly where `owner_id = (SELECT auth.uid())`. `INSERT`/`UPDATE` `WITH CHECK` also ensures `profile_id IS NULL` OR belongs to `(SELECT auth.uid())`. **No broad `OR is_public_readonly = true` policy!** Shared read-only views use server-side lookup / `SECURITY DEFINER` RPC `get_shared_workspace_by_token(p_token_hash text)` returning non-PII fields only.
   - **`workspace_items`:** `SELECT`/`INSERT`/`UPDATE`/`DELETE` via `EXISTS (SELECT 1 FROM public.workspaces w WHERE w.id = workspace_items.workspace_id AND w.owner_id = (SELECT auth.uid()))` in **both** `USING` and `WITH CHECK` (blocks cross-user reparenting on `UPDATE`).
   - **`carts`:** Authenticated `SELECT`/`INSERT`/`UPDATE`/`DELETE` strictly where `owner_id = (SELECT auth.uid()) AND guest_token_hash IS NULL`. **Zero `anon` PostgREST access** — guest carts run exclusively via server routes + `HttpOnly` cookie token hashed with SHA-256.
   - **`cart_items`:** Authenticated `SELECT`/`INSERT`/`UPDATE`/`DELETE` via `EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_items.cart_id AND c.owner_id = (SELECT auth.uid()))` in **both** `USING` and `WITH CHECK`. Zero `anon` access.
   - **`orders`:** Authenticated `SELECT` strictly where `owner_id = (SELECT auth.uid())`. **Zero client `INSERT`/`UPDATE`/`DELETE`** (created & cancelled strictly via validated server routes). Zero `anon` access.
   - **`order_items`:** Authenticated `SELECT` via `EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_items.order_id AND o.owner_id = (SELECT auth.uid()))`. **Zero client `INSERT`/`UPDATE`/`DELETE`**. Zero `anon` access.
   - **Storage:** Not used in v1 (static original assets under `public/images/`).
5. **`supabase/seed.sql`** — Deterministic `UUID`-based seed for 10 categories, 30 fictional DESKORA products + variants + 3D assets, 7 role presets, and 6 published AEO guides.

---

## 3. API & Server Action Contracts

All write endpoints validate input with **Zod**, sanitize user text, enforce ownership checks, and never trust client-supplied prices, stock, or totals.

| Endpoint / Action | Method | Auth | Request Schema | Response / Side Effect |
| --- | --- | --- | --- | --- |
| `/api/catalog` | `GET` | Public | Query: `q`, `category`, `minPrice`, `maxPrice`, `finish`, `inStock`, `compat`, `sort`, `page` | `{ items, total, facets, page }` |
| `/api/catalog/[slug]` | `GET` | Public | Path `slug` | Full product + variants + 3D metadata + related |
| `/api/recommendations` | `POST` | Public | `WorkspaceProfileSchema` | Deterministic scored presets, items, alternatives, budget delta, explanations |
| `/api/cart` | `GET` / `POST` / `PATCH` / `DELETE` | Owner or `HttpOnly` guest cookie (SHA-256 hashed in DB) | `{ productId, variantId, quantity }` or batch `{ items[] }` (`Add Workspace to Cart`) | Merged cart recalculated from server catalog prices (paise); verifies `(productId, variantId)` pair |
| `/api/checkout` | `POST` | Owner or guest cookie | `{ contact, address, notes, items? }` (NO card fields) | Revalidates stock & prices server-side -> creates `placed` demo order + unique `DSK-YYYYMMDD-XXXXXX` ref + optional `HttpOnly` guest order receipt cookie (SHA-256 hash stored, expires 30d) |
| `/api/orders` | `GET` | Owner (or valid single-order guest receipt cookie) | — | Scoped order history; returns `401`/`404` on unauthenticated/foreign order IDs |
| `/api/orders/[orderId]` | `GET` / `PATCH` | Owner | Demo status transition (`cancel` when `placed` — server checks `owner_id` & current status) | Order detail snapshot; rejects arbitrary status/payment mutation |
| `/api/workspaces` | `GET` / `POST` | Auth (or explicit `local` dev mode session) | `SerializedWorkspaceSchema` | List / create saved workspace; rejects foreign `profile_id` |
| `/api/workspaces/[id]` | `GET` / `PATCH` / `DELETE` | Owner (or SHA-256 `share_token` read-only via server/RPC) | Rename, update scene items/theme/camera, duplicate, delete | Validates product/variant IDs against catalog; non-PII read-only view only |
| `/api/workspaces/merge` | `POST` | Auth required | `{ guestWorkspaces: SerializedWorkspace[] }` | Validates every product/variant ID server-side, forces `owner_id = auth.uid()`, deduplicates & imports guest workspaces with conflict report |
| `/api/health` | `GET` | Public | — | `{ ok, dataMode, dbStatus }` (no secrets) |

---

## 4. Catalog Schema & Seed Plan (30 Fictional Products)

All products carry `is_sample_data: true`, fictional DESKORA model names (no real brand trademarks, no fabricated reviews/ratings/certifications). Prices in INR paise.

| Category (10) | Count | Fictional DESKORA Products (30 total) |
| --- | --- | --- |
| `desks-furniture` | 4 | Sora Standard Desk (`140×70`), Kono Compact Desk (`100×60`), Vera Standing Desk (`160×75`), Nord L-Corner Desk (`160×120`) |
| `chairs` | 2 | Arc Task Chair (mesh), Forma Minimal Chair (wood/fabric) |
| `displays-accessories` | 5 | ClearView 24" IPS Display, ClearView 27" QHD Display, Horizon 34" Ultrawide Display, Pivot Single Monitor Arm, Dual Desk Monitor Arm |
| `laptop-stands` | 2 | Lift Aluminum Laptop Stand, Ridge Walnut Riser Stand |
| `keyboards-mice` | 4 | Tactile TKL Mechanical Keyboard, Quiet Full-Size Keyboard, Contoured Wireless Mouse, Compact Travel Mouse |
| `audio` | 3 | Studio Closed-Back Headphones, Nearfield Desk Speakers (Pair), Broadcast Boom Microphone |
| `lighting` | 3 | Draftsman Architect Lamp, Beam Monitor Light Bar, Halo Ambient Desk Lamp |
| `organization-storage` | 4 | Timber Monitor Shelf Riser, Modular Wall Pegboard, Tall 4-Tier Bookcase, Felt Desk Mat + Pen Cup Kit |
| `decor-plants` | 2 | Ceramic Monstera Plant (Small), Trailing Pothos Shelf Plant |
| `cable-management` | 1 | Under-Desk Steel Cable Tray + Sleeve Kit |

Generated deterministically via `scripts/generate-demo-catalog.ts` and verified via `scripts/validate-product-assets.ts`.

---

## 5. 3D Coordinate System, Units & Asset Conventions

- **Coordinate system:** Right-handed Y-up (`+Y` up, `+Z` toward viewer/front of desk, `+X` right).
- **Units:** `1 Three.js unit = 1.0 meter`. Floor plane is `y = 0`.
- **Default room envelope:** `width = 3.6 m` (`x ∈ [-1.8, 1.8]`), `depth = 2.8 m` (`z ∈ [-1.4, 1.4]`), `height = 2.6 m` (`y ∈ [0, 2.6]`). Back wall at `z = -1.4`.
- **Desk reference frame:** Centered around `x = 0, z = -0.75`. Standard tabletop surface sits at `y = 0.75 m` (thickness `0.03 m`).
- **Placement zones & bounds clamping:**
  - `floor`: clamped inside room envelope, `y = 0`
  - `desk`: clamped to active desk tabletop bounding box, `y = deskTopY`
  - `desk-edge`: clamped to back/side edge of desk (`z ≈ deskBackZ`)
  - `monitor`: attached to top-center of active monitor
  - `wall`: clamped to back wall `z = -1.39`
  - `under-desk`: suspended at `y = deskTopY - 0.12`
  - `stand`: snaps onto `laptop-stand` top surface if present, else desk surface
- **Overlap prevention:** Soft AABB (axis-aligned bounding box) warning + push-out nudge option for `desk` and `floor` items (never locks user out of editing).
- **Handedness starting presets (non-restrictive):**
  - `right-handed`: mouse at `+0.30 m` right of keyboard, lamp on `-X` left rear (reduces writing shadow), pen holder/notebook on `-X` or `+X` edge.
  - `left-handed`: mouse at `-0.30 m` left of keyboard, lamp on `+X` right rear, notebook on `-X`.
  - `neutral`: centered balanced arrangement.
- **Room Themes (distinct from product finishes):**
  - `minimal` (warm plaster walls, pale oak floor, crisp daylight)
  - `modern` (soft greige walls, light stone floor, cool neutral key light)
  - `warm-wood` (sandstone walls, honey oak floor, warm evening lamp glow)
  - `dark-studio` (charcoal slate walls, dark walnut floor, focused neutral + warm accent light)
- **Disposal & Memory:** Shared geometries/materials cached per procedural key and `.dispose()`d on unmount; textures `<= 1024px`.

---

## 6. Editor State & Serialization Design

Managed by **Zustand** (`src/features/workspace-studio/state/studioStore.ts`):
- **State slices:** `workspaceId`, `name`, `themeKey`, `handedness`, `items[]`, `selectedId`, `transformMode ('translate' | 'rotate')`, `snapToGrid (boolean)`, `cameraState`, `isDirty`, `history: { past[], future[] }` (capped at 50 snapshots for undo/redo).
- **Serialization schema (`schemaVersion: 1`):**
  ```ts
  interface SerializedWorkspaceV1 {
    schemaVersion: 1;
    workspaceId: string;
    name: string;
    profileId?: string | null;
    themeKey: 'minimal' | 'modern' | 'warm-wood' | 'dark-studio';
    handedness: 'right-handed' | 'left-handed' | 'neutral';
    cameraState?: { position: [number, number, number]; target: [number, number, number] };
    items: Array<{
      instanceKey: string;
      productId: string;
      variantId: string;
      position: [number, number, number];
      rotation: [number, number, number];
      scale?: number;
      customLabel?: string;
    }>;
    createdAt: string;
    updatedAt: string;
  }
  ```
- **Migration handler:** `migrateWorkspace(raw: unknown): SerializedWorkspaceV1` validates with Zod, upgrades older versions sequentially (with test fixtures for `v0 -> v1`), and flags removed/unavailable products cleanly without crashing the studio.

---

## 7. Deterministic Recommendation Scoring Rules

Implemented in pure TypeScript (`src/features/recommendations/engine.ts`), zero external AI calls.

### Scoring Weights (Max 100 pts per candidate product)
| Factor | Weight | Rule |
| --- | --- | --- |
| Essential role need | `35` | Matches `essential_for_roles` intersection with user's selected roles |
| Purpose & secondary role match | `20` | Matches `roles_tags` / workspace purpose |
| Space & dimension fit | `20` | Fits inside `room_width_cm`/`desk_width_cm` or `area_tier`; oversized items penalized `-50` (flagged) |
| Budget fit | `15` | Proportionally fits remaining budget allocation; exceptions explicitly explained |
| Style & lighting preference | `10` | Matches `style_tags` / `lighting_tags` |

### Hard Rules & Deterministic Tie-Breaking
1. **Owned equipment exclusion:** Items matching `existing_equipment` (e.g., user already has `monitor`, `chair`, `desk`, `laptop`, `keyboard`, `mouse`) are excluded unless replacement is requested.
2. **Essential-first greedy packing:** Select one essential desk -> chair -> display/stand -> keyboard/mouse -> lighting -> organization -> decor -> cable management in priority order.
3. **Compatibility check:** Dual-monitor setups require desk width `>= 120 cm` or monitor arm; laptop-stand items paired only when laptop is present.
4. **Unavailable substitution:** Out-of-stock products trigger the highest-scoring in-stock alternative in the same category with an explicit note.
5. **Deterministic tie-breaker:** `(score DESC, essential DESC, price_paise ASC, product.slug ASC)`.
6. **Plain-language explanations:** Every recommended item returns a `reason` string derived from the exact triggered rules; **zero** medical or ergonomic guarantees.

---

## 8. Cart, Checkout & Order Flow

1. **Add to cart** (single product variant OR entire workspace bundle from Studio/Recommendations). Duplicate `(productId, variantId)` lines merge and increment quantity (max 99).
2. **Cart validation** checks current catalog stock status; unavailable lines show inline warning with remove/replace CTA.
3. **Server-side pricing (`src/lib/pricing/calculateTotals.ts`):**
   - `subtotalPaise = Σ (catalogVariantUnitPricePaise * qty)`
   - `shippingPaise = subtotalPaise >= 1500000 ? 0 : 29900` (transparent flat ₹299 demo shipping, free above ₹15,000 — clearly labelled as demo policy)
   - `taxPaise = 0` or inclusive GST breakdown note (transparently displayed so totals match catalog prices without hidden surprises)
   - `totalPaise = subtotalPaise + shippingPaise`
4. **Demo Checkout (`/checkout`):** Collects delivery/contact details ONLY. **No card number, expiry, or CVV inputs.** Prominent banner: *"Demo checkout / payment integration not enabled — no real charge will be processed."*
5. **Order creation:** Inserts immutable `orders` + `order_items` snapshots with unique reference `DSK-YYYYMMDD-XXXXXX` and status `placed`. Redirects to `/orders/[orderId]` confirmation page.
6. **Order management:** `/account/orders` lists user's orders; demo status transitions allowed (`placed -> cancelled` by owner). Cross-user order access returns `404`/`403`.

---

## 9. SEO, AEO & Content Checklist

- **Technical SEO:** SSR on `/`, `/shop`, `/categories/[slug]`, `/products/[slug]`, `/inspiration`, `/guides`, `/guides/[slug]`. Unique `<title>` & `<meta name="description">`, canonical URLs (stripping noisy filter params), `src/app/sitemap.ts`, `src/app/robots.ts`, Open Graph tags, semantic landmarks, breadcrumbs, proper `404`/`not-found.tsx`.
- **JSON-LD Structured Data (accurate visible facts only, zero fake reviews/ratings):**
  - `Organization` & `WebSite` (root)
  - `BreadcrumbList` (categories, products, guides)
  - `Product` + `Offer` (INR price, real catalog availability — NO `aggregateRating`/`review`)
  - `Article` (6 original guides)
- **6 Original AEO Guides (`/guides/[slug]`):**
  1. How to set up a productive student study desk
  2. How to arrange a software developer workspace
  3. What equipment does a beginner video editor need?
  4. How to plan a compact home office
  5. How to choose a monitor for a desk setup
  6. How to organize a left-handed workspace
  Each guide includes a direct answer block at the top, structured headings, product links, assumptions/limitations, author/editor metadata, and updated date.

---

## 10. Accessibility & Responsive Matrix

Target: **WCAG 2.2 AA** (semantic HTML, skip link, keyboard navigation, visible focus rings, `aria-live` announcements for cart/validation/errors, `>= 4.5:1` contrast, `prefers-reduced-motion`, non-color-only states).

| Viewport (CSS px) | Navigation | Store / Catalog | Discover / Recs | DESKORA Studio |
| --- | --- | --- | --- | --- |
| `360px` / `390px` | Compact bar + drawer | 1-column grid, filter sheet | Single-column steps | Simplified toolbar, collapsible drawers, touch orbit, 2D fallback toggle |
| `768px` | Tablet bar + drawer | 2-column grid | Centered card layout | Split viewport + collapsible side drawers |
| `1024px` | Full header | 3-column grid | Side-by-side summary | Compact left/right panels + center 3D |
| `1440px` / `1920px` | Full editorial header | 3–4 column spacious grid | Editorial wide layout | Full 3-pane Studio (`left library / 3D / right inspector`) |

---

## 11. Performance Budgets

- **Initial storefront JS (non-3D routes):** `< 180 KB` gzipped (Three.js/R3F strictly isolated to `/studio/[workspaceId]` dynamic import).
- **3D Studio chunk:** Lazy-loaded via `next/dynamic({ ssr: false })` with progress skeleton.
- **3D scene budget:** `< 120k` triangles, `< 40` draw calls, textures `<= 1024px`.
- **Core Web Vitals targets (local Lighthouse production build):** LCP `< 2.5s`, CLS `< 0.1`, INP `< 200ms`.

---

## 12. Free Deployment Plan

1. **Primary assessment/portfolio deploy (non-commercial):** **Vercel Free (Hobby)** + **Supabase Free (Cloud)** (note: 7-day inactivity auto-pause; personal/non-commercial use only per Vercel ToS).
2. **Commercial-permitted free deploy alternative:** **Netlify Free** (300 credits/mo hard cap) or **Cloudflare Pages + Workers Free** (via OpenNext adapter) + **Supabase Free**.
3. **Local standalone run:** `npm run build && npm start` with `DESKORA_DATA_MODE=local` (zero Docker required) OR `supabase start && DESKORA_DATA_MODE=supabase`.
4. **Environment variables:** Documented in `.env.example` (`DESKORA_DATA_MODE`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_SITE_URL`). Never committed.

---

## 13. Task Breakdown by Stage (Milestones & Dependency Order)

### Milestone 0 — Foundation & Data Layer
| ID | Stage | Description | Files / Modules | Deps | Implementation Approach | Acceptance Criteria | Tests | Risks | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `T0-01` | Foundation | Isolate Git repo, scaffold Next.js 16 + TS 5.9 + Tailwind 4 + ESLint 9 + Prettier | `package.json`, `tsconfig.json`, `next.config.ts`, `src/styles/tokens.css`, `.gitignore`, `.env.example` | Approval | Pin verified versions from audit; set `transpilePackages` for `three`/R3F/Drei | `npm run typecheck`, `npm run lint`, `npm run build` succeed | Smoke build + lint | TS7/ESLint10 peer breaks (mitigated by pins) | Clean scaffold committed |
| `T0-02` | Foundation | Design tokens & editorial shell (header, footer, nav, legal pages, error/loading states) | `src/app/layout.tsx`, `src/components/layout/*`, `/about`, `/contact`, `/privacy`, `/terms`, `/shipping-returns`, `not-found.tsx` | `T0-01` | Warm off-white (`#F7F5F0`), charcoal type (`#1E1D1B`), Muted Forest Green accent (`#2F5241`), skip link, responsive drawer | Zero console errors; responsive 360–1920; accessible landmarks | RTL nav test | Visual drift vs. editorial direction | Shell matches Editorial Workspace Commerce |
| `T0-03` | Foundation | Catalog seed (30 fictional products), Zod schemas, DB adapter (`local` + `supabase`), SQL migrations | `src/types/*`, `src/lib/validation/*`, `src/lib/db/*`, `src/data/*`, `scripts/*`, `supabase/migrations/*`, `supabase/seed.sql` | `T0-01` | Repository pattern switching explicitly on `DESKORA_DATA_MODE`; integer paise; asset validator script | All 30 products pass validation; migrations valid SQL | Unit tests for schemas & validator | Docker stopped (covered by local adapter) | Seed + migrations complete |

### Milestone 1 — Stage One: DISCOVER
| ID | Stage | Description | Files / Modules | Deps | Implementation Approach | Acceptance Criteria | Tests | Risks | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `T1-01` | Discover | 5-screen onboarding wizard (Screens A–E) + `/workspace` entry | `src/app/workspace/page.tsx`, `src/app/workspace/discover/page.tsx`, `src/features/discover/*` | `T0-02`, `T0-03` | React Hook Form + Zod; progress bar, back/continue, "Not sure" defaults, localStorage draft, no login required | Multi-role, custom text, space/existing gear, INR budget, preferences all persist across reload | Unit + RTL validation + E2E flow | Losing draft on refresh | Normalized `WorkspaceProfile` produced |

### Milestone 2 — Stage Two: RECOMMEND
| ID | Stage | Description | Files / Modules | Deps | Implementation Approach | Acceptance Criteria | Tests | Risks | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `T2-01` | Recommend | Deterministic weighted recommendation engine + 7 role presets | `src/features/recommendations/engine.ts`, `src/data/presets/*` | `T0-03` | Pure TS scoring (35/20/20/15/10), tie-breaker, owned-item filter, compact-space check, in-stock swaps | Deterministic output across repeated runs; zero medical claims | Comprehensive Vitest suite (15+ cases) | Edge cases with empty budget/all owned | All rule invariants green |
| `T2-02` | Recommend | Recommendations UI + `/inspiration` gallery | `src/app/workspace/recommendations/page.tsx`, `src/app/inspiration/page.tsx`, `src/features/recommendations/components/*` | `T1-01`, `T2-01` | Show preset preview, "Why this setup?", essential/optional badges, budget diff, swap/remove/add, CTAs | Nothing forced into cart; Customize opens Studio with exact items | RTL + E2E Discover->Recommend | Unclear price deltas | Interactive recommendations live |

### Milestone 3 — Stage Three: DESIGN (DESKORA STUDIO)
| ID | Stage | Description | Files / Modules | Deps | Implementation Approach | Acceptance Criteria | Tests | Risks | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `T3-01` | Design | Procedural 3D object library (all 30 catalog items) + room themes | `src/features/workspace-studio/objects/*`, `src/features/workspace-studio/scene/*` | `T0-03` | Metric procedural meshes, shared materials, disposal, 4 room themes, handedness presets | Every productId resolves to valid 3D mesh; theme ≠ product finish | Unit check: 30/30 product keys mapped | Geometry perf / memory leaks | Clean room + all assets render |
| `T3-02` | Design | Zustand editor store, undo/redo, bounds clamp, serialization + migrations | `src/features/workspace-studio/state/*`, `src/features/workspace-studio/serialization/*` | `T3-01` | 50-step history, `schemaVersion: 1`, `migrateWorkspace`, keyboard shortcuts, soft overlap check | Save/restore round-trip lossless; unavailable items flagged | Unit tests for store, undo/redo, migration | Corrupted saved JSON | Robust state layer |
| `T3-03` | Design | Studio 3-pane UI, TransformControls, camera presets, WebGL fallback, Add-to-Cart | `src/app/studio/[workspaceId]/page.tsx`, `src/features/workspace-studio/controls/*`, `panels/*` | `T3-01`, `T3-02` | `dynamic(..., { ssr: false })`, ErrorBoundary, `webglcontextlost` listener, 2D fallback builder | Orbit/zoom/pan, select/move/rotate, finish switch, dup/del, save, cart all work | E2E Studio + fallback test | WebGL absent in headless CI | Studio & 2D fallback work |

### Milestone 4 — Stage Four: SHOP
| ID | Stage | Description | Files / Modules | Deps | Implementation Approach | Acceptance Criteria | Tests | Risks | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `T4-01` | Shop | Catalog `/shop`, `/categories/[slug]`, `/products/[slug]` + URL search/filter/sort | `src/app/(store)/*`, `src/features/catalog/*`, `src/components/products/*` | `T0-03` | Server-rendered pages, URL query params, variants, compatibility, Add to Workspace CTA, empty/loading/error states | Search/filter/sort shareable via URL; zero fake reviews | Unit + RTL + E2E browse/filter | Duplicate filter URLs (canonicalized) | Full catalog experience |
| `T4-02` | Shop | Persistent cart + `/cart` + server pricing engine | `src/app/cart/page.tsx`, `src/features/cart/*`, `src/lib/pricing/*`, `src/app/api/cart/route.ts` | `T0-03`, `T4-01` | Merge duplicate variants, persist across reload, server recalculation in paise, Add Complete Workspace | Tampered client price ignored; unavailable items handled | Unit pricing + API + E2E cart | Race conditions on qty update | Verified cart |
| `T4-03` | Shop | Demo checkout (`/checkout`), order creation & history (`/orders/[orderId]`, `/account/orders`) | `src/app/checkout/page.tsx`, `src/app/orders/[orderId]/page.tsx`, `src/features/checkout/*`, `src/features/orders/*` | `T4-02` | Clear demo banner, NO card fields, Zod validation, server order snapshot, owner scoping, cancel action | Order persisted & viewable; foreign order ID rejected | Unit + API ownership + E2E checkout | Accidental payment wording | Honest demo checkout complete |

### Milestone 5 — Stage Five: SAVE, Auth & Quality Polish
| ID | Stage | Description | Files / Modules | Deps | Implementation Approach | Acceptance Criteria | Tests | Risks | DoD |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `T5-01` | Save | Saved workspace library, guest local save, auth/Supabase sync, guest merge, read-only share | `src/app/account/*`, `src/features/saved-workspaces/*`, `src/app/api/workspaces/*` | `T3-02`, `T4-03` | Rename/duplicate/delete w/ confirm, edit, add-to-cart, device-local notice, post-login merge w/ dedupe | Guest & auth flows verified; RLS isolates private data | Unit merge + E2E save/reopen/delete | Duplicate names on merge | Full lifecycle complete |
| `T5-02` | Quality | Original product & inspiration imagery generated from our 3D scenes + homepage editorial composition | `public/images/*`, `src/app/page.tsx`, `src/components/storefront/*` | `T3-01`, `T4-01` | Capture procedural 3D studio renders to PNG/WebP + clean SVG fallbacks; asymmetric hero | Zero external copyright; crisp editorial aesthetic | Asset validator script | Headless WebGL capture quirk | Visuals complete & licensed |
| `T5-03` | Quality | 6 AEO guides + SEO metadata + JSON-LD + `sitemap.ts` + `robots.ts` | `src/app/guides/*`, `src/data/guides/*`, `src/lib/seo/*`, `src/app/sitemap.ts`, `src/app/robots.ts` | `T4-01` | Direct answers, assumptions/limitations, valid JSON-LD (no fake ratings) | JSON-LD parses cleanly; canonicals & sitemap verified | Unit JSON-LD + build check | Accidental fabricated claim | SEO/AEO complete |
| `T5-04` | Quality | Final QA: lint, format, typecheck, unit/integration, Playwright E2E (6 viewports), prod build, README | `tests/*`, `README.md`, `docs/TESTING.md`, `docs/ARCHITECTURE.md` | All | Run all checks; report actual pass/fail results honestly; verify screenshots | Zero critical lint/type/build errors; core tests pass | Full suite execution | Disk space during Playwright | Ready for owner report |

---

## 14. Resolved Owner Decisions (2026-12-19)

1. **Folder name:** **Decided — `deskora/`** (matches brand `DESKORA` and `spec.md` Section 17).
2. **Accent color:** **Decided — Muted Forest Green (`#2F5241`)**.
3. **Data mode:** **Decided — Dual-mode** (`local` zero-Docker store default for immediate local testing + full committed `supabase/` SQL migrations/RLS ready for Docker/Cloud Supabase).
4. **Hosting intent:** **Decided — Vercel Hobby** (personal/assessment demo; commercial launch would require Netlify Free, Cloudflare Pages, or Vercel Pro).
5. **Original imagery method:** **Decided — Original renders captured from our own procedural 3D Studio + crisp editorial SVGs**.

*Status: All design decisions resolved. Awaiting explicit go-ahead to start Milestone 0 implementation.*

---

## 15. Exact Post-Approval Command Sequence

```powershell
# Only run AFTER explicit owner approval:
cd "c:\Users\sv computers\Desktop\auspify\deskora"
git init
npm init -y
npm install next@16.5.3 react@19.3.1 react-dom@19.3.1 tailwindcss@4.3.5 @tailwindcss/postcss@4.3.5 lucide-react@1.94.0 three@0.187.0 @react-three/fiber@9.8.2 @react-three/drei@10.7.9 zustand@5.1.0 zod@4.6.7 react-hook-form@7.94.0 @hookform/resolvers@7.0.22 @supabase/supabase-js@2.120.1 @supabase/ssr@0.12.7
npm install -D typescript@5.9.3 @types/node@24.19.5 @types/react@19.3.4 @types/react-dom@19.3.0 @types/three@0.187.0 eslint@9.39.5 eslint-config-next@16.5.3 prettier@3.10.3 tsx@4.23.16 vitest@5.1.2 @testing-library/react@16.3.3 @testing-library/jest-dom@8.0.0 jsdom@31.3.0 @playwright/test@1.66.1

# Verification gates:
npx tsx scripts/validate-product-assets.ts
npm run lint
npm run typecheck
npm run test
npm run build
npm run test:e2e
```

---

## 16. Rollback & Recovery Strategy

- **Git checkpoints:** Commit at the end of each milestone (`M0`–`M5`) on the isolated `deskora/` repo so any failing milestone can be cleanly rolled back via `git revert` or branch reset without losing docs or prior working milestones.
- **Database rollback:** Local `.data/` store can be wiped & re-seeded instantly; Supabase migrations are sequential and re-runnable via `supabase db reset`.
- **Dependency lock:** Commit `package-lock.json` immediately after Milestone 0 installation.
- **3D Studio recovery:** Corrupt or invalid workspace JSON falls back gracefully to a safe empty/preset room with an explicit error toast and reset/re-import option.
