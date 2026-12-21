-- LUMIO — Assessments, Coding Playground & Gamification Tables
-- Answer keys (quiz_options.is_correct) and hidden coding tests are NEVER exposed to clients.

CREATE TABLE lumio.quizzes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_id UUID NOT NULL REFERENCES lumio.courses(id) ON DELETE CASCADE,
  lesson_id UUID,
  title TEXT NOT NULL,
  version INT NOT NULL DEFAULT 1,
  pass_score_pct INT NOT NULL DEFAULT 67 CHECK (pass_score_pct BETWEEN 1 AND 100),
  max_attempts INT NOT NULL DEFAULT 5 CHECK (max_attempts >= 1),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lumio.quiz_questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES lumio.quizzes(id) ON DELETE CASCADE,
  prompt TEXT NOT NULL,
  points INT NOT NULL DEFAULT 1 CHECK (points > 0),
  position INT NOT NULL DEFAULT 0,
  UNIQUE (quiz_id, id)
);

CREATE TABLE lumio.quiz_options (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL,
  question_id UUID NOT NULL,
  label TEXT NOT NULL,
  is_correct BOOLEAN NOT NULL DEFAULT FALSE,
  FOREIGN KEY (quiz_id, question_id) REFERENCES lumio.quiz_questions(quiz_id, id) ON DELETE CASCADE
);

CREATE TABLE lumio.quiz_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  quiz_id UUID NOT NULL REFERENCES lumio.quizzes(id) ON DELETE RESTRICT,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  score_pct INT NOT NULL CHECK (score_pct BETWEEN 0 AND 100),
  passed BOOLEAN NOT NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lumio.coding_challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  course_id UUID REFERENCES lumio.courses(id) ON DELETE SET NULL,
  language TEXT NOT NULL CHECK (language IN ('python', 'java', 'javascript', 'html_css')),
  difficulty TEXT NOT NULL CHECK (difficulty IN ('beginner', 'intermediate', 'advanced')),
  title TEXT NOT NULL,
  instructions_md TEXT NOT NULL,
  starter_code TEXT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE lumio.coding_test_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  challenge_id UUID NOT NULL REFERENCES lumio.coding_challenges(id) ON DELETE CASCADE,
  is_hidden BOOLEAN NOT NULL DEFAULT TRUE,
  stdin_text TEXT NOT NULL DEFAULT '',
  expected_stdout TEXT NOT NULL DEFAULT '',
  weight INT NOT NULL DEFAULT 1 CHECK (weight > 0)
);

CREATE TABLE lumio.saved_code_drafts (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES lumio.coding_challenges(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, challenge_id)
);

-- Append-only XP Ledger (levels derived from SUM(amount))
CREATE TABLE lumio.xp_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  source_type TEXT NOT NULL,
  source_id TEXT NOT NULL,
  amount INT NOT NULL,
  idempotency_key TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, idempotency_key)
);

CREATE TABLE lumio.streaks (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  current_streak INT NOT NULL DEFAULT 0 CHECK (current_streak >= 0),
  longest_streak INT NOT NULL DEFAULT 0 CHECK (longest_streak >= 0),
  last_active_local_date DATE,
  timezone TEXT NOT NULL DEFAULT 'UTC',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- RLS & Column-Level Revokes
REVOKE ALL ON TABLE
  lumio.quizzes, lumio.quiz_questions, lumio.quiz_options, lumio.quiz_attempts,
  lumio.coding_challenges, lumio.coding_test_cases, lumio.saved_code_drafts,
  lumio.xp_ledger, lumio.streaks
FROM anon, authenticated;

ALTER TABLE lumio.quiz_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.quiz_options FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.coding_test_cases ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.coding_test_cases FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.xp_ledger ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.xp_ledger FORCE ROW LEVEL SECURITY;
ALTER TABLE lumio.streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE lumio.streaks FORCE ROW LEVEL SECURITY;

-- NEVER expose quiz_options.is_correct to clients
GRANT SELECT (id, quiz_id, question_id, label) ON lumio.quiz_options TO authenticated;
REVOKE SELECT (is_correct) ON lumio.quiz_options FROM anon, authenticated;

-- NEVER expose hidden test cases to clients
GRANT SELECT (id, challenge_id, stdin_text, expected_stdout) ON lumio.coding_test_cases TO authenticated;
CREATE POLICY visible_tests_only ON lumio.coding_test_cases
  FOR SELECT TO authenticated USING (is_hidden = FALSE);

-- XP ledger & streaks: owner read-only, ZERO client writes
GRANT SELECT ON lumio.xp_ledger, lumio.streaks TO authenticated;
CREATE POLICY xp_select_own ON lumio.xp_ledger FOR SELECT TO authenticated USING (user_id = auth.uid());
CREATE POLICY streak_select_own ON lumio.streaks FOR SELECT TO authenticated USING (user_id = auth.uid());
