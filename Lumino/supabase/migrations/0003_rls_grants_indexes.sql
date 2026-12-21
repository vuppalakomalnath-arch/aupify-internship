-- LUMIO Milestone 2 — Row Level Security, Least-Privilege Grants & Indexes
-- Both ENABLE and FORCE ROW LEVEL SECURITY are applied to all exposed tables.

-- Performance indexes for foreign keys and common filters
CREATE INDEX idx_profiles_username ON lumio.profiles(username);
CREATE INDEX idx_courses_status_category ON lumio.courses(status, category_id);
CREATE INDEX idx_courses_owner ON lumio.courses(owner_id);
CREATE INDEX idx_course_sections_course_pos ON lumio.course_sections(course_id, position);
CREATE INDEX idx_lessons_course_section_pos ON lumio.lessons(course_id, section_id, position);
CREATE INDEX idx_enrollments_user ON lumio.enrollments(user_id);
CREATE INDEX idx_enrollments_course ON lumio.enrollments(course_id);
CREATE INDEX idx_lesson_progress_user_course ON lumio.lesson_progress(user_id, course_id);

-- Revoke broad default privileges before granting least-privilege access
REVOKE ALL ON TABLE
  lumio.profiles,
  lumio.user_capabilities,
  lumio.user_privacy_settings,
  lumio.user_notification_preferences,
  lumio.course_categories,
  lumio.courses,
  lumio.course_instructors,
  lumio.course_sections,
  lumio.lessons,
  lumio.enrollments,
  lumio.lesson_progress
FROM anon, authenticated;

-- Enable & force RLS on every table
ALTER TABLE lumio.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.user_capabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.user_capabilities FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.user_privacy_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.user_privacy_settings FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.user_notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.user_notification_preferences FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.course_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.course_categories FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.courses FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.course_instructors ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.course_instructors FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.course_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.course_sections FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.lessons FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.enrollments FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.lesson_progress FORCE ROW LEVEL SECURITY;

-- 1. PROFILES: owner sees own; public sees only if opted-in via user_privacy_settings
GRANT SELECT (id, username, display_name, avatar_url, bio, skills, is_deactivated, created_at)
  ON lumio.profiles TO anon, authenticated;
GRANT UPDATE (username, display_name, avatar_url, bio, skills, timezone)
  ON lumio.profiles TO authenticated;

-- Security-definer helper so anon never needs table grants on user_privacy_settings
CREATE OR REPLACE FUNCTION lumio.is_profile_public(target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT target_user_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM lumio.user_privacy_settings ups
    WHERE ups.user_id = target_user_id
      AND ups.show_public_profile = TRUE
  );
$$;
REVOKE EXECUTE ON FUNCTION lumio.is_profile_public(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION lumio.is_profile_public(UUID) TO anon, authenticated;

CREATE POLICY profiles_select_own_or_public ON lumio.profiles
  FOR SELECT TO anon, authenticated
  USING (
    auth_user_id = auth.uid()
    OR (
      is_deactivated = FALSE
      AND is_user_deleted = FALSE
      AND lumio.is_profile_public(lumio.profiles.auth_user_id)
    )
  );

CREATE POLICY profiles_update_own ON lumio.profiles
  FOR UPDATE TO authenticated
  USING (auth_user_id = auth.uid())
  WITH CHECK (auth_user_id = auth.uid());

-- 2. USER_CAPABILITIES: owner reads own; NO client writes (admin RPC/service role only)
GRANT SELECT ON lumio.user_capabilities TO authenticated;

CREATE POLICY capabilities_select_own_or_admin ON lumio.user_capabilities
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR lumio.has_capability(auth.uid(), 'admin'));

-- 3. USER_PRIVACY_SETTINGS: strictly owner-only
GRANT SELECT, UPDATE ON lumio.user_privacy_settings TO authenticated;

CREATE POLICY privacy_select_own ON lumio.user_privacy_settings
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY privacy_update_own ON lumio.user_privacy_settings
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 4. USER_NOTIFICATION_PREFERENCES: strictly owner-only
GRANT SELECT, UPDATE ON lumio.user_notification_preferences TO authenticated;

CREATE POLICY notif_prefs_select_own ON lumio.user_notification_preferences
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY notif_prefs_update_own ON lumio.user_notification_preferences
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 5. CATALOG (public read of published content only)
GRANT SELECT ON lumio.course_categories TO anon, authenticated;
CREATE POLICY categories_public_read ON lumio.course_categories
  FOR SELECT TO anon, authenticated USING (TRUE);

-- Security-definer helper so anon never needs table grants on course_instructors
CREATE OR REPLACE FUNCTION lumio.is_course_instructor(target_course_id UUID, target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT target_user_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM lumio.course_instructors ci
    WHERE ci.course_id = target_course_id AND ci.user_id = target_user_id
  );
$$;
REVOKE EXECUTE ON FUNCTION lumio.is_course_instructor(UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION lumio.is_course_instructor(UUID, UUID) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION lumio.has_capability(UUID, TEXT) TO anon, authenticated;

GRANT SELECT ON lumio.courses TO anon, authenticated;
CREATE POLICY courses_read_published_or_instructor ON lumio.courses
  FOR SELECT TO anon, authenticated
  USING (
    status = 'published'
    OR owner_id = auth.uid()
    OR lumio.has_capability(auth.uid(), 'admin')
    OR lumio.is_course_instructor(lumio.courses.id, auth.uid())
  );

GRANT SELECT ON lumio.course_sections TO anon, authenticated;
CREATE POLICY sections_read_via_course ON lumio.course_sections
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lumio.courses c
      WHERE c.id = lumio.course_sections.course_id
        AND (
          c.status = 'published'
          OR c.owner_id = auth.uid()
          OR lumio.has_capability(auth.uid(), 'admin')
        )
    )
  );

GRANT SELECT ON lumio.lessons TO anon, authenticated;
CREATE POLICY lessons_read_via_course_or_entitlement ON lumio.lessons
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM lumio.courses c
      WHERE c.id = lumio.lessons.course_id
        AND (
          c.owner_id = auth.uid()
          OR lumio.has_capability(auth.uid(), 'admin')
          OR (
            c.status = 'published'
            AND lumio.lessons.is_published = TRUE
            AND (
              lumio.lessons.is_preview = TRUE
              OR EXISTS (
                SELECT 1 FROM lumio.enrollments e
                WHERE e.course_id = c.id
                  AND e.user_id = auth.uid()
                  AND e.status IN ('active', 'completed')
              )
            )
          )
        )
    )
  );

-- 6. ENROLLMENTS & PROGRESS: strictly owner reads own; writes go through verified server logic
GRANT SELECT ON lumio.enrollments TO authenticated;
CREATE POLICY enrollments_select_own ON lumio.enrollments
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR lumio.has_capability(auth.uid(), 'admin'));

GRANT SELECT ON lumio.lesson_progress TO authenticated;
CREATE POLICY lesson_progress_select_own ON lumio.lesson_progress
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR lumio.has_capability(auth.uid(), 'admin'));

-- 7. COURSE_INSTRUCTORS: course owners/admins read membership
GRANT SELECT ON lumio.course_instructors TO authenticated;
CREATE POLICY course_instructors_select ON lumio.course_instructors
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR lumio.has_capability(auth.uid(), 'admin'));
