-- DESKORA Migration 0003: Carts, Orders & Immutable Snapshots
-- Child tables cart_items and order_items carry NO owner_id column.
-- All currency stored in integer paise. Demo checkout never collects card numbers/CVV.

CREATE TABLE IF NOT EXISTS deskora.carts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  guest_token_hash text UNIQUE CHECK (guest_token_hash IS NULL OR char_length(guest_token_hash) = 64),
  expires_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK ((owner_id IS NOT NULL) <> (guest_token_hash IS NOT NULL)),
  CHECK (guest_token_hash IS NULL OR expires_at IS NOT NULL)
);

CREATE TABLE IF NOT EXISTS deskora.cart_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id uuid NOT NULL REFERENCES deskora.carts(id) ON DELETE CASCADE,
  product_id uuid NOT NULL REFERENCES deskora.products(id) ON DELETE RESTRICT,
  variant_id uuid NOT NULL,
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (cart_id, product_id, variant_id),
  CONSTRAINT fk_cart_items_product_variant
    FOREIGN KEY (product_id, variant_id)
    REFERENCES deskora.product_variants (product_id, id)
    ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS deskora.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_ref text NOT NULL UNIQUE,
  owner_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  is_user_deleted boolean NOT NULL DEFAULT false,
  guest_order_secret_hash text CHECK (guest_order_secret_hash IS NULL OR char_length(guest_order_secret_hash) = 64),
  guest_token_expires_at timestamptz,
  status text NOT NULL DEFAULT 'placed' CHECK (status IN ('placed', 'processing', 'shipped', 'delivered', 'cancelled')),
  is_demo_order boolean NOT NULL DEFAULT true,
  payment_status text NOT NULL DEFAULT 'demo_not_collected' CHECK (payment_status = 'demo_not_collected'),
  subtotal_paise integer NOT NULL CHECK (subtotal_paise >= 0),
  shipping_paise integer NOT NULL CHECK (shipping_paise >= 0),
  tax_paise integer NOT NULL CHECK (tax_paise >= 0),
  total_paise integer NOT NULL CHECK (total_paise = subtotal_paise + shipping_paise + tax_paise),
  currency text NOT NULL DEFAULT 'INR' CHECK (currency = 'INR'),
  delivery_name text NOT NULL,
  delivery_email text NOT NULL,
  delivery_phone text NOT NULL,
  delivery_address_line1 text NOT NULL,
  delivery_address_line2 text,
  delivery_city text NOT NULL,
  delivery_state text NOT NULL,
  delivery_postal_code text NOT NULL,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  CHECK (owner_id IS NOT NULL OR guest_order_secret_hash IS NOT NULL OR is_user_deleted = true),
  CHECK (NOT (is_user_deleted = true AND owner_id IS NOT NULL))
);

CREATE TABLE IF NOT EXISTS deskora.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES deskora.orders(id) ON DELETE RESTRICT,
  product_id uuid REFERENCES deskora.products(id) ON DELETE SET NULL,
  variant_id uuid,
  product_name_snapshot text NOT NULL,
  variant_name_snapshot text,
  sku_snapshot text NOT NULL,
  unit_price_paise_snapshot integer NOT NULL CHECK (unit_price_paise_snapshot >= 0),
  quantity integer NOT NULL CHECK (quantity BETWEEN 1 AND 99),
  line_total_paise integer NOT NULL CHECK (line_total_paise = unit_price_paise_snapshot * quantity),
  CHECK (variant_id IS NULL OR product_id IS NOT NULL),
  -- PG 15+ composite FK: ensures variant belongs to product_id; clears ONLY variant_id on variant delete.
  CONSTRAINT fk_order_items_product_variant
    FOREIGN KEY (product_id, variant_id)
    REFERENCES deskora.product_variants (product_id, id)
    ON DELETE SET NULL (variant_id)
);
