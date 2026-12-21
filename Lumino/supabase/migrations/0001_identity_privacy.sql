-- Isolated schema for LUMIO (safe to share one Supabase database)
CREATE SCHEMA IF NOT EXISTS lumio;
GRANT USAGE ON SCHEMA lumio TO anon, authenticated;

-- LUMIO Milestone 2 — Identity, Capabilities, Privacy & Notification Preferences
-- Uniform UUID strategy matching Supabase auth.users(id).
-- Zero organization/school/college/enterprise tenant tables (individual platform only).

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 1. Public/Community Profile (NEVER stores email, phone, or auth secrets)
CREATE TABLE lumio.profiles (
  id UUID PRIMARY KEY,
  auth_user_id UUID UNIQUE REFERENCES auth.users(id) ON DELETE SET NULL,
  username TEXT NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9][a-z0-9_-]{2,29}$'),
  display_name TEXT NOT NULL CHECK (char_length(display_name) BETWEEN 1 AND 80),
  avatar_url TEXT,
  bio TEXT CHECK (bio IS NULL OR char_length(bio) <= 400),
  skills TEXT[] NOT NULL DEFAULT '{}'::TEXT[] CHECK (cardinality(skills) <= 12),
  timezone TEXT NOT NULL DEFAULT 'UTC',
  is_deactivated BOOLEAN NOT NULL DEFAULT FALSE,
  is_user_deleted BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 2. User Capabilities (a user may hold multiple capabilities; admin-only writes)
CREATE TABLE lumio.user_capabilities (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  capability TEXT NOT NULL CHECK (capability IN ('learner', 'instructor', 'admin')),
  granted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  granted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, capability)
);

-- 3. Privacy Settings (privacy-by-default: public visibility flags start FALSE)
CREATE TABLE lumio.user_privacy_settings (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  show_public_profile BOOLEAN NOT NULL DEFAULT FALSE,
  show_public_achievements BOOLEAN NOT NULL DEFAULT FALSE,
  leaderboard_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  dm_policy TEXT NOT NULL DEFAULT 'following' CHECK (dm_policy IN ('everyone', 'following', 'nobody')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Notification Preferences
CREATE TABLE lumio.user_notification_preferences (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  in_app_replies BOOLEAN NOT NULL DEFAULT TRUE,
  in_app_follows BOOLEAN NOT NULL DEFAULT TRUE,
  in_app_course BOOLEAN NOT NULL DEFAULT TRUE,
  email_digest BOOLEAN NOT NULL DEFAULT FALSE,
  email_announcements BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Keep updated_at current
CREATE OR REPLACE FUNCTION lumio.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = ''
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION lumio.set_updated_at() FROM PUBLIC;

CREATE TRIGGER trg_profiles_updated_at
  BEFORE UPDATE ON lumio.profiles
  FOR EACH ROW EXECUTE FUNCTION lumio.set_updated_at();

CREATE TRIGGER trg_privacy_updated_at
  BEFORE UPDATE ON lumio.user_privacy_settings
  FOR EACH ROW EXECUTE FUNCTION lumio.set_updated_at();

CREATE TRIGGER trg_notif_prefs_updated_at
  BEFORE UPDATE ON lumio.user_notification_preferences
  FOR EACH ROW EXECUTE FUNCTION lumio.set_updated_at();

-- Capability check helper (SECURITY DEFINER with empty search_path)
CREATE OR REPLACE FUNCTION lumio.has_capability(target_user_id UUID, cap TEXT)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM lumio.user_capabilities uc
    WHERE uc.user_id = target_user_id
      AND uc.capability = cap
  );
$$;

REVOKE EXECUTE ON FUNCTION lumio.has_capability(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION lumio.has_capability(UUID, TEXT) TO authenticated;

-- Bootstrap defaults when a new auth user signs up
CREATE OR REPLACE FUNCTION lumio.handle_new_auth_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
DECLARE
  base_slug TEXT;
  final_username TEXT;
BEGIN
  base_slug := lower(regexp_replace(split_part(COALESCE(NEW.email, 'learner'), '@', 1), '[^a-z0-9_-]', '', 'g'));
  IF char_length(base_slug) < 3 THEN
    base_slug := 'learner';
  END IF;
  final_username := left(base_slug, 20) || '-' || substr(replace(NEW.id::TEXT, '-', ''), 1, 6);

  INSERT INTO lumio.profiles (id, auth_user_id, username, display_name)
  VALUES (
    NEW.id,
    NEW.id,
    final_username,
    COALESCE(NULLIF(trim(NEW.raw_user_meta_data ->> 'display_name'), ''), 'LUMIO Learner')
  );

  INSERT INTO lumio.user_capabilities (user_id, capability)
  VALUES (NEW.id, 'learner');

  INSERT INTO lumio.user_privacy_settings (user_id)
  VALUES (NEW.id);

  INSERT INTO lumio.user_notification_preferences (user_id)
  VALUES (NEW.id);

  RETURN NEW;
END;
$$;

REVOKE EXECUTE ON FUNCTION lumio.handle_new_auth_user() FROM PUBLIC;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION lumio.handle_new_auth_user();

-- Anonymize public profile on auth.users deletion (preserves referential integrity without PII)
CREATE OR REPLACE FUNCTION lumio.anonymize_profile_on_user_delete()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  UPDATE lumio.profiles
  SET display_name = 'Deleted Learner',
      username = 'deleted-' || substr(replace(OLD.id::TEXT, '-', ''), 1, 12),
      avatar_url = NULL,
      bio = NULL,
      skills = '{}'::TEXT[],
      is_deactivated = TRUE,
      is_user_deleted = TRUE,
      updated_at = NOW()
  WHERE auth_user_id = OLD.id;

  RETURN OLD;
END;
$$;

REVOKE EXECUTE ON FUNCTION lumio.anonymize_profile_on_user_delete() FROM PUBLIC;

CREATE TRIGGER before_auth_user_deleted_anonymize_profile
  BEFORE DELETE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION lumio.anonymize_profile_on_user_delete();
