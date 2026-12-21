-- LUMIO — Community, Commerce, Certificates & Operations Tables

CREATE TABLE lumio.community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tag TEXT NOT NULL DEFAULT 'General',
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 2000),
  status TEXT NOT NULL DEFAULT 'visible' CHECK (status IN ('visible', 'hidden', 'removed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lumio.community_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES lumio.community_posts(id) ON DELETE CASCADE,
  author_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  body TEXT NOT NULL CHECK (char_length(body) BETWEEN 1 AND 1000),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lumio.user_blocks (
  blocker_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  blocked_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  CHECK (blocker_id <> blocked_id),
  PRIMARY KEY (blocker_id, blocked_id)
);

CREATE TABLE lumio.content_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  target_type TEXT NOT NULL CHECK (target_type IN ('post', 'user')),
  target_id UUID NOT NULL,
  reason TEXT NOT NULL CHECK (char_length(reason) BETWEEN 3 AND 500),
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Commerce with immutable snapshots & integer minor units (paise)
CREATE TABLE lumio.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_ref TEXT NOT NULL UNIQUE,
  owner_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  is_user_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  currency TEXT NOT NULL DEFAULT 'INR' CHECK (currency ~ '^[A-Z]{3}$'),
  subtotal_minor BIGINT NOT NULL CHECK (subtotal_minor >= 0),
  total_minor BIGINT NOT NULL CHECK (total_minor >= 0),
  status TEXT NOT NULL CHECK (status IN ('pending', 'paid', 'demo_paid', 'failed', 'refunded')),
  idempotency_key TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK (owner_id IS NOT NULL OR is_user_deleted = TRUE)
);

CREATE TABLE lumio.order_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES lumio.orders(id) ON DELETE RESTRICT,
  course_id UUID REFERENCES lumio.courses(id) ON DELETE SET NULL,
  course_title_snapshot TEXT NOT NULL,
  course_slug_snapshot TEXT NOT NULL,
  unit_price_minor BIGINT NOT NULL CHECK (unit_price_minor >= 0),
  currency TEXT NOT NULL DEFAULT 'INR'
);

CREATE TABLE lumio.webhook_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider TEXT NOT NULL,
  event_id TEXT NOT NULL UNIQUE,
  event_type TEXT NOT NULL,
  status TEXT NOT NULL,
  processed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lumio.certificates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  verification_id TEXT NOT NULL UNIQUE,
  user_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  display_name_snapshot TEXT NOT NULL,
  course_id UUID REFERENCES lumio.courses(id) ON DELETE SET NULL,
  course_title_snapshot TEXT NOT NULL,
  issuer_name_snapshot TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  revoked_at TIMESTAMPTZ
);

CREATE TABLE lumio.admin_audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  target_type TEXT NOT NULL,
  target_id TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE OR REPLACE FUNCTION lumio.detach_orders_on_user_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE lumio.orders
  SET is_user_deleted = TRUE
  WHERE owner_id = OLD.id;
  RETURN OLD;
END;
$$;

REVOKE EXECUTE ON FUNCTION lumio.detach_orders_on_user_delete() FROM PUBLIC;

CREATE TRIGGER before_auth_user_deleted_detach_orders
  BEFORE DELETE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION lumio.detach_orders_on_user_delete();

-- Enable & Force RLS on sensitive tables
ALTER TABLE lumio.user_blocks ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.user_blocks FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.content_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.content_reports FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.orders FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.order_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.order_items FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.admin_audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.admin_audit_logs FORCE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE
  lumio.user_blocks, lumio.content_reports, lumio.orders, lumio.order_items,
  lumio.webhook_events, lumio.admin_audit_logs
FROM anon, authenticated;

GRANT SELECT, INSERT, DELETE ON lumio.user_blocks TO authenticated;
CREATE POLICY blocks_own ON lumio.user_blocks
  FOR ALL TO authenticated
  USING (blocker_id = auth.uid()) WITH CHECK (blocker_id = auth.uid());

-- Reporter identity NEVER visible to reported users
GRANT SELECT ON lumio.content_reports TO authenticated;
CREATE POLICY reports_admin_or_reporter ON lumio.content_reports
  FOR SELECT TO authenticated
  USING (reporter_id = auth.uid() OR lumio.has_capability(auth.uid(), 'admin'));

GRANT SELECT ON lumio.orders TO authenticated;
CREATE POLICY orders_own_or_admin ON lumio.orders
  FOR SELECT TO authenticated
  USING (owner_id = auth.uid() OR lumio.has_capability(auth.uid(), 'admin'));

GRANT SELECT ON lumio.order_items TO authenticated;
CREATE POLICY order_items_via_order ON lumio.order_items
  FOR SELECT TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lumio.orders o
      WHERE o.id = lumio.order_items.order_id
        AND (o.owner_id = auth.uid() OR lumio.has_capability(auth.uid(), 'admin'))
    )
  );
