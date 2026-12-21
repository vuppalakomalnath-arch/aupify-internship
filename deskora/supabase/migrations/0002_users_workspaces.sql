-- DESKORA Migration 0002: Users, Discovery Profiles, Workspaces & Items
-- Guest workspaces remain local-only in browser localStorage until sign-in merge.
-- Child table workspace_items carries NO owner_id column; ownership inherited from workspaces.

CREATE TABLE IF NOT EXISTS deskora.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text CHECK (display_name IS NULL OR char_length(trim(display_name)) <= 120),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS deskora.workspace_profiles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  roles text[] NOT NULL DEFAULT '{}',
  purpose text NOT NULL,
  area_tier text NOT NULL CHECK (area_tier IN ('compact', 'medium', 'spacious', 'custom')),
  room_width_cm numeric(6, 2) CHECK (room_width_cm IS NULL OR room_width_cm > 0),
  room_depth_cm numeric(6, 2) CHECK (room_depth_cm IS NULL OR room_depth_cm > 0),
  desk_width_cm numeric(6, 2) CHECK (desk_width_cm IS NULL OR desk_width_cm > 0),
  desk_depth_cm numeric(6, 2) CHECK (desk_depth_cm IS NULL OR desk_depth_cm > 0),
  room_type text NOT NULL,
  existing_desk boolean NOT NULL DEFAULT false,
  existing_equipment text[] NOT NULL DEFAULT '{}',
  custom_equipment text[] NOT NULL DEFAULT '{}',
  -- Non-medical user preference notes only; never infer medical conditions.
  accessibility_notes text CHECK (accessibility_notes IS NULL OR char_length(accessibility_notes) <= 500),
  budget_tier text NOT NULL,
  budget_max_paise integer CHECK (budget_max_paise IS NULL OR budget_max_paise >= 0),
  display_pref text NOT NULL,
  desk_size_pref text NOT NULL,
  handedness text NOT NULL CHECK (handedness IN ('right-handed', 'left-handed', 'neutral')),
  style_pref text NOT NULL,
  lighting_pref text NOT NULL,
  storage_pref text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (id, owner_id)
);

CREATE TABLE IF NOT EXISTS deskora.workspaces (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  profile_id uuid,
  name text NOT NULL CHECK (char_length(trim(name)) BETWEEN 1 AND 120),
  theme_key text NOT NULL CHECK (theme_key IN ('minimal', 'modern', 'warm-wood', 'dark-studio')),
  handedness text NOT NULL CHECK (handedness IN ('right-handed', 'left-handed', 'neutral')),
  camera_state jsonb,
  thumbnail_url text,
  share_token_hash text UNIQUE CHECK (share_token_hash IS NULL OR char_length(share_token_hash) = 64),
  share_expires_at timestamptz,
  is_public_readonly boolean NOT NULL DEFAULT false,
  schema_version integer NOT NULL DEFAULT 1 CHECK (schema_version >= 1),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  -- PG 15+ composite FK: enforces matching owner at engine level; clears ONLY profile_id on delete.
  CONSTRAINT fk_workspaces_profile_owner
    FOREIGN KEY (profile_id, owner_id)
    REFERENCES deskora.workspace_profiles (id, owner_id)
    ON DELETE SET NULL (profile_id)
);

CREATE TABLE IF NOT EXISTS deskora.workspace_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  workspace_id uuid NOT NULL REFERENCES deskora.workspaces(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES deskora.products(id) ON DELETE RESTRICT,
  variant_id uuid,
  instance_key text NOT NULL CHECK (char_length(trim(instance_key)) BETWEEN 1 AND 120),
  pos_x double precision NOT NULL DEFAULT 0,
  pos_y double precision NOT NULL DEFAULT 0,
  pos_z double precision NOT NULL DEFAULT 0,
  rot_x double precision NOT NULL DEFAULT 0,
  rot_y double precision NOT NULL DEFAULT 0,
  rot_z double precision NOT NULL DEFAULT 0,
  scale_uniform double precision NOT NULL DEFAULT 1 CHECK (scale_uniform > 0 AND scale_uniform <= 5),
  custom_label text CHECK (custom_label IS NULL OR char_length(custom_label) <= 120),
  locked boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (workspace_id, instance_key),
  CONSTRAINT fk_workspace_items_product_variant
    FOREIGN KEY (product_id, variant_id)
    REFERENCES deskora.product_variants (product_id, id)
    ON DELETE RESTRICT
);
