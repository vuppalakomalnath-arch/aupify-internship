-- LUMIO Milestone 2 — Row Level Security, Least-Privilege Grants & Indexes
-- Both ENABLE and FORCE ROW LEVEL SECURITY are applied to all exposed tables.

-- Performance indexes for foreign keys and common filters
CREATE INDEX idx_profiles_username ON public.profiles(username);
CREATE INDEX idx_courses_status_category ON public.courses(status, category_id);
CREATE INDEX idx_courses_owner ON public.courses(owner_id);
CREATE INDEX idx_course_sections_course_pos ON public.course_sections(course_id, position);
CREATE INDEX idx_lessons_course_section_pos ON public.lessons(course_id, section_id, position);
CREATE INDEX idx_enrollments_user ON public.enrollments(user_id);
CREATE INDEX idx_enrollments_course ON public.enrollments(course_id);
CREATE INDEX idx_lesson_progress_user_course ON public.lesson_progress(user_id, course_id);

-- Revoke broad default privileges before granting least-privilege access
REVOKE ALL ON TABLE
  public.profiles,
  public.user_capabilities,
  public.user_privacy_settings,
  public.user_notification_preferences,
  public.course_categories,
  public.courses,
  public.course_instructors,
  public.course_sections,
  public.lessons,
  public.enrollments,
  public.lesson_progress
FROM anon, authenticated;

-- Enable & force RLS on every table
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles FORCE ROW LEVEL SECURITY;
ALTER TABLE public.user_capabilities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_capabilities FORCE ROW LEVEL SECURITY;
ALTER TABLE public.user_privacy_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_privacy_settings FORCE ROW LEVEL SECURITY;
ALTER TABLE public.user_notification_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_notification_preferences FORCE ROW LEVEL SECURITY;
ALTER TABLE public.course_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_categories FORCE ROW LEVEL SECURITY;
ALTER TABLE public.courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.courses FORCE ROW LEVEL SECURITY;
ALTER TABLE public.course_instructors ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_instructors FORCE ROW LEVEL SECURITY;
ALTER TABLE public.course_sections ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.course_sections FORCE ROW LEVEL SECURITY;
ALTER TABLE public.lessons ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lessons FORCE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.enrollments FORCE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lesson_progress FORCE ROW LEVEL SECURITY;

-- 1. PROFILES: owner sees own; public sees only if opted-in via user_privacy_settings
GRANT SELECT (id, username, display_name, avatar_url, bio, skills, is_deactivated, created_at)
  ON public.profiles TO anon, authenticated;
GRANT UPDATE (username, display_name, avatar_url, bio, skills, timezone)
  ON public.profiles TO authenticated;

-- Security-definer helper so anon never needs table grants on user_privacy_settings
CREATE OR REPLACE FUNCTION public.is_profile_public(target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT target_user_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.user_privacy_settings ups
    WHERE ups.user_id = target_user_id
      AND ups.show_public_profile = TRUE
  );
$$;
REVOKE EXECUTE ON FUNCTION public.is_profile_public(UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_profile_public(UUID) TO anon, authenticated;

CREATE POLICY profiles_select_own_or_public ON public.profiles
  FOR SELECT TO anon, authenticated
  USING (
    auth_user_id = auth.uid()
    OR (
      is_deactivated = FALSE
      AND is_user_deleted = FALSE
      AND public.is_profile_public(public.profiles.auth_user_id)
    )
  );

CREATE POLICY profiles_update_own ON public.profiles
  FOR UPDATE TO authenticated
  USING (auth_user_id = auth.uid())
  WITH CHECK (auth_user_id = auth.uid());

-- 2. USER_CAPABILITIES: owner reads own; NO client writes (admin RPC/service role only)
GRANT SELECT ON public.user_capabilities TO authenticated;

CREATE POLICY capabilities_select_own_or_admin ON public.user_capabilities
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_capability(auth.uid(), 'admin'));

-- 3. USER_PRIVACY_SETTINGS: strictly owner-only
GRANT SELECT, UPDATE ON public.user_privacy_settings TO authenticated;

CREATE POLICY privacy_select_own ON public.user_privacy_settings
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY privacy_update_own ON public.user_privacy_settings
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 4. USER_NOTIFICATION_PREFERENCES: strictly owner-only
GRANT SELECT, UPDATE ON public.user_notification_preferences TO authenticated;

CREATE POLICY notif_prefs_select_own ON public.user_notification_preferences
  FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY notif_prefs_update_own ON public.user_notification_preferences
  FOR UPDATE TO authenticated
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- 5. CATALOG (public read of published content only)
GRANT SELECT ON public.course_categories TO anon, authenticated;
CREATE POLICY categories_public_read ON public.course_categories
  FOR SELECT TO anon, authenticated USING (TRUE);

-- Security-definer helper so anon never needs table grants on course_instructors
CREATE OR REPLACE FUNCTION public.is_course_instructor(target_course_id UUID, target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT target_user_id IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.course_instructors ci
    WHERE ci.course_id = target_course_id AND ci.user_id = target_user_id
  );
$$;
REVOKE EXECUTE ON FUNCTION public.is_course_instructor(UUID, UUID) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_course_instructor(UUID, UUID) TO anon, authenticated;

GRANT EXECUTE ON FUNCTION public.has_capability(UUID, TEXT) TO anon, authenticated;

GRANT SELECT ON public.courses TO anon, authenticated;
CREATE POLICY courses_read_published_or_instructor ON public.courses
  FOR SELECT TO anon, authenticated
  USING (
    status = 'published'
    OR owner_id = auth.uid()
    OR public.has_capability(auth.uid(), 'admin')
    OR public.is_course_instructor(public.courses.id, auth.uid())
  );

GRANT SELECT ON public.course_sections TO anon, authenticated;
CREATE POLICY sections_read_via_course ON public.course_sections
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = public.course_sections.course_id
        AND (
          c.status = 'published'
          OR c.owner_id = auth.uid()
          OR public.has_capability(auth.uid(), 'admin')
        )
    )
  );

GRANT SELECT ON public.lessons TO anon, authenticated;
CREATE POLICY lessons_read_via_course_or_entitlement ON public.lessons
  FOR SELECT TO anon, authenticated
  USING (
    EXISTS (
      SELECT 1 FROM public.courses c
      WHERE c.id = public.lessons.course_id
        AND (
          c.owner_id = auth.uid()
          OR public.has_capability(auth.uid(), 'admin')
          OR (
            c.status = 'published'
            AND public.lessons.is_published = TRUE
            AND (
              public.lessons.is_preview = TRUE
              OR EXISTS (
                SELECT 1 FROM public.enrollments e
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
GRANT SELECT ON public.enrollments TO authenticated;
CREATE POLICY enrollments_select_own ON public.enrollments
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_capability(auth.uid(), 'admin'));

GRANT SELECT ON public.lesson_progress TO authenticated;
CREATE POLICY lesson_progress_select_own ON public.lesson_progress
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_capability(auth.uid(), 'admin'));

-- 7. COURSE_INSTRUCTORS: course owners/admins read membership
GRANT SELECT ON public.course_instructors TO authenticated;
CREATE POLICY course_instructors_select ON public.course_instructors
  FOR SELECT TO authenticated
  USING (user_id = auth.uid() OR public.has_capability(auth.uid(), 'admin'));
