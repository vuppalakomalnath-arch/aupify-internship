-- DESKORA Migration 0004: Indexes, Triggers, Security Functions, Grants & RLS
-- Every table gets REVOKE ALL + least-privilege GRANT + ENABLE + FORCE ROW LEVEL SECURITY.

-- 1. Indexes on FKs and frequently queried columns
CREATE INDEX IF NOT EXISTS idx_product_categories_sort ON public.product_categories (sort_order);
CREATE INDEX IF NOT EXISTS idx_products_category ON public.products (category_id);
CREATE INDEX IF NOT EXISTS idx_products_published_stock ON public.products (is_published, stock_status);
CREATE INDEX IF NOT EXISTS idx_products_price ON public.products (price_paise);
CREATE INDEX IF NOT EXISTS idx_product_variants_product ON public.product_variants (product_id);
CREATE INDEX IF NOT EXISTS idx_product_assets_product ON public.product_assets (product_id);
CREATE INDEX IF NOT EXISTS idx_product_assets_type ON public.product_assets (product_id, asset_type);
CREATE INDEX IF NOT EXISTS idx_workspace_presets_role ON public.workspace_presets (role_key, is_published);
CREATE INDEX IF NOT EXISTS idx_guides_published ON public.guides (is_published);
CREATE INDEX IF NOT EXISTS idx_workspace_profiles_owner ON public.workspace_profiles (owner_id);
CREATE INDEX IF NOT EXISTS idx_workspaces_owner ON public.workspaces (owner_id);
CREATE INDEX IF NOT EXISTS idx_workspaces_profile_owner ON public.workspaces (profile_id, owner_id);
CREATE INDEX IF NOT EXISTS idx_workspace_items_workspace ON public.workspace_items (workspace_id);
CREATE INDEX IF NOT EXISTS idx_workspace_items_product ON public.workspace_items (product_id);
CREATE INDEX IF NOT EXISTS idx_workspace_items_prod_var ON public.workspace_items (product_id, variant_id);
CREATE INDEX IF NOT EXISTS idx_carts_owner ON public.carts (owner_id);
CREATE INDEX IF NOT EXISTS idx_carts_expires ON public.carts (expires_at) WHERE guest_token_hash IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_cart_items_cart ON public.cart_items (cart_id);
CREATE INDEX IF NOT EXISTS idx_cart_items_product ON public.cart_items (product_id);
CREATE INDEX IF NOT EXISTS idx_orders_owner_created ON public.orders (owner_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders (status);
CREATE INDEX IF NOT EXISTS idx_order_items_order ON public.order_items (order_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product ON public.order_items (product_id);
CREATE INDEX IF NOT EXISTS idx_order_items_prod_var ON public.order_items (product_id, variant_id);

-- 2. Trigger & security helper functions (all explicit search_path = '')
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS trigger
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER trg_product_categories_updated BEFORE UPDATE ON public.product_categories
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_products_updated BEFORE UPDATE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_guides_updated BEFORE UPDATE ON public.guides
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_workspace_profiles_updated BEFORE UPDATE ON public.workspace_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_workspaces_updated BEFORE UPDATE ON public.workspaces
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_carts_updated BEFORE UPDATE ON public.carts
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();
CREATE TRIGGER trg_orders_updated BEFORE UPDATE ON public.orders
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id)
  VALUES (NEW.id)
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS trg_auth_users_after_insert_profile ON auth.users;
CREATE TRIGGER trg_auth_users_after_insert_profile
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- DB-013: Run BEFORE auth.users delete so CHECK constraint passes & contact/street PII is scrubbed.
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
    is_user_deleted = true,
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

DROP TRIGGER IF EXISTS trg_auth_users_before_delete_orders ON auth.users;
CREATE TRIGGER trg_auth_users_before_delete_orders
  BEFORE DELETE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_user_deleted();

-- DB-015: Atomically detach both product_id & variant_id on product delete (no CHECK trigger-order race).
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

DROP TRIGGER IF EXISTS trg_products_before_delete_order_items ON public.products;
CREATE TRIGGER trg_products_before_delete_order_items
  BEFORE DELETE ON public.products
  FOR EACH ROW EXECUTE FUNCTION public.detach_order_items_on_product_delete();

-- DB-002: Share read-only workspace by SHA-256 token hash only (non-PII fields, no enumeration).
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
      FROM public.workspace_items wi
      WHERE wi.workspace_id = w.id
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

-- 3. Least-privilege REVOKE ALL / GRANT + ENABLE & FORCE ROW LEVEL SECURITY
REVOKE ALL ON TABLE
  public.product_categories, public.products, public.product_variants,
  public.product_assets, public.workspace_presets, public.guides,
  public.profiles, public.workspace_profiles, public.workspaces,
  public.workspace_items, public.carts, public.cart_items,
  public.orders, public.order_items
FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE
  public.product_categories, public.products, public.product_variants,
  public.product_assets, public.workspace_presets, public.guides
TO anon, authenticated;

GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT UPDATE (display_name) ON TABLE public.profiles TO authenticated;

GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE
  public.workspace_profiles, public.workspaces, public.workspace_items,
  public.carts, public.cart_items
TO authenticated;

GRANT SELECT ON TABLE public.orders, public.order_items TO authenticated;

ALTER TABLE public.product_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_categories FORCE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products FORCE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_variants FORCE ROW LEVEL SECURITY;
ALTER TABLE public.product_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_assets FORCE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_presets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_presets FORCE ROW LEVEL SECURITY;
ALTER TABLE public.guides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.guides FORCE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces FORCE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspace_items FORCE ROW LEVEL SECURITY;
ALTER TABLE public.carts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.carts FORCE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items FORCE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders FORCE ROW LEVEL SECURITY;
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_items FORCE ROW LEVEL SECURITY;

-- 4. Public catalog read-only policies
CREATE POLICY product_categories_select_public ON public.product_categories
  FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY products_select_published ON public.products
  FOR SELECT TO anon, authenticated USING (is_published = true);
CREATE POLICY product_variants_select_published ON public.product_variants
  FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_variants.product_id AND p.is_published = true));
CREATE POLICY product_assets_select_published ON public.product_assets
  FOR SELECT TO anon, authenticated
  USING (EXISTS (SELECT 1 FROM public.products p WHERE p.id = product_assets.product_id AND p.is_published = true));
CREATE POLICY workspace_presets_select_published ON public.workspace_presets
  FOR SELECT TO anon, authenticated USING (is_published = true);
CREATE POLICY guides_select_published ON public.guides
  FOR SELECT TO anon, authenticated USING (is_published = true);

-- 5. Profiles (PK = auth.uid(), column-level UPDATE granted on display_name only)
CREATE POLICY profiles_select_own ON public.profiles
  FOR SELECT TO authenticated USING (id = (SELECT auth.uid()));
CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated
  USING (id = (SELECT auth.uid()))
  WITH CHECK (id = (SELECT auth.uid()));

-- 6. Workspace profiles
CREATE POLICY workspace_profiles_select_own ON public.workspace_profiles
  FOR SELECT TO authenticated USING (owner_id = (SELECT auth.uid()));
CREATE POLICY workspace_profiles_insert_own ON public.workspace_profiles
  FOR INSERT TO authenticated WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY workspace_profiles_update_own ON public.workspace_profiles
  FOR UPDATE TO authenticated
  USING (owner_id = (SELECT auth.uid()))
  WITH CHECK (owner_id = (SELECT auth.uid()));
CREATE POLICY workspace_profiles_delete_own ON public.workspace_profiles
  FOR DELETE TO authenticated USING (owner_id = (SELECT auth.uid()));

-- 7. Workspaces (owner-only; NO broad is_public_readonly SELECT policy)
CREATE POLICY workspaces_select_own ON public.workspaces
  FOR SELECT TO authenticated USING (owner_id = (SELECT auth.uid()));
CREATE POLICY workspaces_insert_own ON public.workspaces
  FOR INSERT TO authenticated
  WITH CHECK (
    owner_id = (SELECT auth.uid())
    AND (
      profile_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.workspace_profiles wp
        WHERE wp.id = workspaces.profile_id
          AND wp.owner_id = (SELECT auth.uid())
      )
    )
  );
CREATE POLICY workspaces_update_own ON public.workspaces
  FOR UPDATE TO authenticated
  USING (owner_id = (SELECT auth.uid()))
  WITH CHECK (
    owner_id = (SELECT auth.uid())
    AND (
      profile_id IS NULL
      OR EXISTS (
        SELECT 1 FROM public.workspace_profiles wp
        WHERE wp.id = workspaces.profile_id
          AND wp.owner_id = (SELECT auth.uid())
      )
    )
  );
CREATE POLICY workspaces_delete_own ON public.workspaces
  FOR DELETE TO authenticated USING (owner_id = (SELECT auth.uid()));

-- 8. Workspace items (parent-join ownership; NO owner_id column)
CREATE POLICY workspace_items_select_own ON public.workspace_items
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.workspaces w WHERE w.id = workspace_items.workspace_id AND w.owner_id = (SELECT auth.uid())));
CREATE POLICY workspace_items_insert_own ON public.workspace_items
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.workspaces w WHERE w.id = workspace_items.workspace_id AND w.owner_id = (SELECT auth.uid())));
CREATE POLICY workspace_items_update_own ON public.workspace_items
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.workspaces w WHERE w.id = workspace_items.workspace_id AND w.owner_id = (SELECT auth.uid())))
  WITH CHECK (EXISTS (SELECT 1 FROM public.workspaces w WHERE w.id = workspace_items.workspace_id AND w.owner_id = (SELECT auth.uid())));
CREATE POLICY workspace_items_delete_own ON public.workspace_items
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.workspaces w WHERE w.id = workspace_items.workspace_id AND w.owner_id = (SELECT auth.uid())));

-- 9. Carts (authenticated only; guest carts accessed strictly via server routes)
CREATE POLICY carts_select_own ON public.carts
  FOR SELECT TO authenticated USING (owner_id = (SELECT auth.uid()) AND guest_token_hash IS NULL);
CREATE POLICY carts_insert_own ON public.carts
  FOR INSERT TO authenticated WITH CHECK (owner_id = (SELECT auth.uid()) AND guest_token_hash IS NULL);
CREATE POLICY carts_update_own ON public.carts
  FOR UPDATE TO authenticated
  USING (owner_id = (SELECT auth.uid()) AND guest_token_hash IS NULL)
  WITH CHECK (owner_id = (SELECT auth.uid()) AND guest_token_hash IS NULL);
CREATE POLICY carts_delete_own ON public.carts
  FOR DELETE TO authenticated USING (owner_id = (SELECT auth.uid()) AND guest_token_hash IS NULL);

-- 10. Cart items (parent-join ownership; NO owner_id column)
CREATE POLICY cart_items_select_own ON public.cart_items
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_items.cart_id AND c.owner_id = (SELECT auth.uid()) AND c.guest_token_hash IS NULL));
CREATE POLICY cart_items_insert_own ON public.cart_items
  FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_items.cart_id AND c.owner_id = (SELECT auth.uid()) AND c.guest_token_hash IS NULL));
CREATE POLICY cart_items_update_own ON public.cart_items
  FOR UPDATE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_items.cart_id AND c.owner_id = (SELECT auth.uid()) AND c.guest_token_hash IS NULL))
  WITH CHECK (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_items.cart_id AND c.owner_id = (SELECT auth.uid()) AND c.guest_token_hash IS NULL));
CREATE POLICY cart_items_delete_own ON public.cart_items
  FOR DELETE TO authenticated
  USING (EXISTS (SELECT 1 FROM public.carts c WHERE c.id = cart_items.cart_id AND c.owner_id = (SELECT auth.uid()) AND c.guest_token_hash IS NULL));

-- 11. Orders & Order items (SELECT ONLY for owners; all writes server-side)
CREATE POLICY orders_select_own ON public.orders
  FOR SELECT TO authenticated USING (owner_id = (SELECT auth.uid()));
CREATE POLICY order_items_select_own ON public.order_items
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.orders o WHERE o.id = order_items.order_id AND o.owner_id = (SELECT auth.uid())));
