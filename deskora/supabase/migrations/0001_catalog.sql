-- Isolated schema for DESKORA (safe to share one Supabase database)
CREATE SCHEMA IF NOT EXISTS deskora;
GRANT USAGE ON SCHEMA deskora TO anon, authenticated;

-- DESKORA Migration 0001: Public Catalog Schema
-- Uniform UUID PK/FK strategy. Integer minor currency units (paise).
-- Target: PostgreSQL 15+ (Supabase default: PostgreSQL 17).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS deskora.product_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  name text NOT NULL,
  description text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  image_url text,
  seo_title text,
  seo_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS deskora.products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  sku text NOT NULL UNIQUE,
  category_id uuid NOT NULL REFERENCES deskora.product_categories(id) ON DELETE RESTRICT,
  name text NOT NULL,
  short_description text NOT NULL,
  description text NOT NULL,
  price_paise integer NOT NULL CHECK (price_paise >= 0),
  stock_status text NOT NULL CHECK (stock_status IN ('in_stock', 'low_stock', 'out_of_stock', 'preorder')),
  stock_qty integer NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  width_cm numeric(6, 2) CHECK (width_cm IS NULL OR width_cm > 0),
  depth_cm numeric(6, 2) CHECK (depth_cm IS NULL OR depth_cm > 0),
  height_cm numeric(6, 2) CHECK (height_cm IS NULL OR height_cm > 0),
  weight_kg numeric(6, 2) CHECK (weight_kg IS NULL OR weight_kg >= 0),
  specs_json jsonb NOT NULL DEFAULT '{}'::jsonb,
  compatibility_tags text[] NOT NULL DEFAULT '{}',
  roles_tags text[] NOT NULL DEFAULT '{}',
  style_tags text[] NOT NULL DEFAULT '{}',
  lighting_tags text[] NOT NULL DEFAULT '{}',
  essential_for_roles text[] NOT NULL DEFAULT '{}',
  is_published boolean NOT NULL DEFAULT true,
  is_sample_data boolean NOT NULL DEFAULT true,
  seo_title text,
  seo_description text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS deskora.product_variants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES deskora.products(id) ON DELETE CASCADE,
  sku text NOT NULL UNIQUE,
  name text NOT NULL,
  finish_key text NOT NULL,
  color_hex text NOT NULL CHECK (color_hex ~ '^#[0-9A-Fa-f]{6}$'),
  price_delta_paise integer NOT NULL DEFAULT 0,
  stock_status text NOT NULL CHECK (stock_status IN ('in_stock', 'low_stock', 'out_of_stock', 'preorder')),
  stock_qty integer NOT NULL DEFAULT 0 CHECK (stock_qty >= 0),
  is_default boolean NOT NULL DEFAULT false,
  UNIQUE (product_id, id)
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_product_variants_one_default
  ON deskora.product_variants (product_id)
  WHERE is_default = true;

CREATE TABLE IF NOT EXISTS deskora.product_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid NOT NULL REFERENCES deskora.products(id) ON DELETE CASCADE,
  asset_type text NOT NULL CHECK (asset_type IN ('image', 'procedural', 'glb')),
  is_primary boolean NOT NULL DEFAULT false,
  model_key text,
  model_url text,
  thumbnail_url text,
  gallery_urls text[] NOT NULL DEFAULT '{}',
  width_m numeric(6, 3) CHECK (width_m IS NULL OR width_m > 0),
  depth_m numeric(6, 3) CHECK (depth_m IS NULL OR depth_m > 0),
  height_m numeric(6, 3) CHECK (height_m IS NULL OR height_m > 0),
  default_pos jsonb NOT NULL DEFAULT '[0,0,0]'::jsonb,
  default_rot jsonb NOT NULL DEFAULT '[0,0,0]'::jsonb,
  placement_zone text NOT NULL CHECK (placement_zone IN ('floor', 'desk', 'desk-edge', 'wall', 'monitor', 'under-desk', 'stand')),
  supported_finishes text[] NOT NULL DEFAULT '{}',
  model_version integer NOT NULL DEFAULT 1 CHECK (model_version >= 1)
);

CREATE TABLE IF NOT EXISTS deskora.workspace_presets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  role_key text NOT NULL,
  name text NOT NULL,
  description text NOT NULL,
  intended_use text NOT NULL,
  space_tier text NOT NULL CHECK (space_tier IN ('compact', 'medium', 'spacious')),
  theme_key text NOT NULL CHECK (theme_key IN ('minimal', 'modern', 'warm-wood', 'dark-studio')),
  handedness_default text NOT NULL CHECK (handedness_default IN ('right-handed', 'left-handed', 'neutral')),
  items_json jsonb NOT NULL DEFAULT '[]'::jsonb,
  estimated_min_paise integer NOT NULL CHECK (estimated_min_paise >= 0),
  estimated_max_paise integer NOT NULL CHECK (estimated_max_paise >= estimated_min_paise),
  thumbnail_url text,
  is_published boolean NOT NULL DEFAULT true
);

CREATE TABLE IF NOT EXISTS deskora.guides (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  direct_answer text NOT NULL,
  body_sections jsonb NOT NULL DEFAULT '[]'::jsonb,
  author_name text NOT NULL,
  editor_name text NOT NULL,
  assumptions_limitations text NOT NULL,
  related_product_slugs text[] NOT NULL DEFAULT '{}',
  is_published boolean NOT NULL DEFAULT true,
  seo_title text,
  seo_description text,
  published_at timestamptz,
  updated_at timestamptz NOT NULL DEFAULT now()
);
