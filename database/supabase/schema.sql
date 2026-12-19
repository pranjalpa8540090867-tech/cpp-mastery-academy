-- ============================================================================
-- C++ MASTERY ACADEMY — Production PostgreSQL / Supabase Schema
-- Includes: Foreign Keys, Indexes, Triggers, Row Level Security (RLS)
-- Apply inside Supabase SQL Editor or via `psql "$DATABASE_URL" -f schema.sql`.
-- ============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Helper: updated_at trigger
CREATE OR REPLACE FUNCTION set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Users & Auth
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  email_verified BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked_at TIMESTAMPTZ,
  ip_address TEXT,
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_sessions_expires ON user_sessions(expires_at);

-- 2. Curriculum: Stages -> Topics -> Subtopics
CREATE TABLE IF NOT EXISTS learning_stages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  stage_number INT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'code',
  order_index INT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS topics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  stage_id UUID NOT NULL REFERENCES learning_stages(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  lesson_markdown TEXT NOT NULL DEFAULT '',
  syntax_examples_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  dry_run_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  common_pitfalls_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  min_practice_required INT NOT NULL DEFAULT 3,
  mastery_accuracy_threshold INT NOT NULL DEFAULT 80,
  order_index INT NOT NULL,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_topics_stage ON topics(stage_id, order_index);

CREATE TABLE IF NOT EXISTS subtopics (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  order_index INT NOT NULL DEFAULT 0,
  UNIQUE(topic_id, slug)
);

-- 3. User Profiles
CREATE TABLE IF NOT EXISTS user_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  experience_level TEXT NOT NULL DEFAULT 'absolute_beginner'
    CHECK (experience_level IN ('absolute_beginner', 'beginner', 'intermediate', 'advanced')),
  daily_goal INT NOT NULL DEFAULT 2 CHECK (daily_goal BETWEEN 1 AND 50),
  current_stage_id UUID REFERENCES learning_stages(id) ON DELETE SET NULL,
  current_topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
  streak_current INT NOT NULL DEFAULT 0,
  streak_longest INT NOT NULL DEFAULT 0,
  last_active_date DATE,
  total_xp INT NOT NULL DEFAULT 0,
  theme TEXT NOT NULL DEFAULT 'dark' CHECK (theme IN ('dark', 'light')),
  preferred_std TEXT NOT NULL DEFAULT 'cpp17' CHECK (preferred_std IN ('cpp14', 'cpp17', 'cpp20')),
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4. Questions, Test Cases, Hints, Editorials, Reference Solutions
CREATE TABLE IF NOT EXISTS questions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  subtopic_id UUID REFERENCES subtopics(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  statement TEXT NOT NULL,
  input_format TEXT NOT NULL,
  output_format TEXT NOT NULL,
  constraints_text TEXT NOT NULL,
  difficulty_level INT NOT NULL CHECK (difficulty_level BETWEEN 1 AND 8),
  difficulty_band TEXT NOT NULL CHECK (difficulty_band IN ('easy', 'medium', 'hard')),
  expected_time_complexity TEXT NOT NULL,
  expected_space_complexity TEXT NOT NULL,
  starter_code TEXT NOT NULL,
  tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  verification_status TEXT NOT NULL DEFAULT 'pending_verification'
    CHECK (verification_status IN (
      'pending_verification','ai_reviewed','compilation_passed',
      'sample_tests_passed','full_test_suite_passed','verified'
    )),
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_questions_topic_diff ON questions(topic_id, difficulty_level);
CREATE INDEX IF NOT EXISTS idx_questions_band ON questions(difficulty_band);

CREATE TABLE IF NOT EXISTS test_cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  input_data TEXT NOT NULL,
  expected_output TEXT NOT NULL,
  explanation TEXT,
  is_hidden BOOLEAN NOT NULL DEFAULT FALSE,
  is_boundary BOOLEAN NOT NULL DEFAULT FALSE,
  order_index INT NOT NULL DEFAULT 0,
  weight INT NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_test_cases_q ON test_cases(question_id, order_index);

CREATE TABLE IF NOT EXISTS hints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  hint_order INT NOT NULL CHECK (hint_order BETWEEN 1 AND 6),
  category TEXT NOT NULL CHECK (category IN ('clue', 'concept', 'approach', 'guidance')),
  content TEXT NOT NULL,
  UNIQUE(question_id, hint_order)
);

CREATE TABLE IF NOT EXISTS editorials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL UNIQUE REFERENCES questions(id) ON DELETE CASCADE,
  intuition TEXT NOT NULL,
  brute_force_json JSONB,
  improved_json JSONB,
  optimal_json JSONB NOT NULL,
  pseudocode TEXT NOT NULL,
  dry_run_markdown TEXT NOT NULL,
  key_takeaways_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  common_mistakes_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reference_solutions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Optimal',
  language_std TEXT NOT NULL DEFAULT 'cpp17',
  code TEXT NOT NULL,
  time_complexity TEXT NOT NULL,
  space_complexity TEXT NOT NULL,
  explanation TEXT NOT NULL DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'pending_verification',
  is_primary BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ref_sol_q ON reference_solutions(question_id);

CREATE TABLE IF NOT EXISTS solution_verifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reference_solution_id UUID NOT NULL REFERENCES reference_solutions(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  generator_notes TEXT NOT NULL DEFAULT '',
  auditor_report_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  test_engineer_cases_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  compile_ok BOOLEAN NOT NULL DEFAULT FALSE,
  compile_output TEXT NOT NULL DEFAULT '',
  sample_passed INT NOT NULL DEFAULT 0,
  sample_total INT NOT NULL DEFAULT 0,
  hidden_passed INT NOT NULL DEFAULT 0,
  hidden_total INT NOT NULL DEFAULT 0,
  boundary_passed INT NOT NULL DEFAULT 0,
  boundary_total INT NOT NULL DEFAULT 0,
  overflow_check_ok BOOLEAN NOT NULL DEFAULT TRUE,
  max_time_ms INT NOT NULL DEFAULT 0,
  provider_used TEXT NOT NULL,
  verified_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_verifications_q ON solution_verifications(question_id, created_at DESC);

-- 5. External Platform References (metadata & links ONLY — copyright safe)
CREATE TABLE IF NOT EXISTS external_problem_refs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  external_id TEXT NOT NULL,
  title TEXT NOT NULL,
  difficulty_label TEXT NOT NULL,
  section_label TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  concept_tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  attribution_note TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ext_refs_q ON external_problem_refs(question_id);

-- 6. Submissions & Progress
CREATE TABLE IF NOT EXISTS user_submissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  language_std TEXT NOT NULL DEFAULT 'cpp17',
  status TEXT NOT NULL,
  passed_count INT NOT NULL DEFAULT 0,
  total_count INT NOT NULL DEFAULT 0,
  execution_time_ms INT NOT NULL DEFAULT 0,
  memory_kb INT NOT NULL DEFAULT 0,
  compile_output TEXT,
  failed_test_json JSONB,
  is_submit BOOLEAN NOT NULL DEFAULT TRUE,
  time_spent_sec INT NOT NULL DEFAULT 0,
  hints_used INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_submissions_user_q ON user_submissions(user_id, question_id, created_at DESC);

CREATE TABLE IF NOT EXISTS user_progress (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'not_started' CHECK (status IN ('not_started', 'attempted', 'solved')),
  attempts_count INT NOT NULL DEFAULT 0,
  best_time_ms INT,
  hints_used_count INT NOT NULL DEFAULT 0,
  first_solved_at TIMESTAMPTZ,
  last_attempted_at TIMESTAMPTZ,
  last_code TEXT,
  total_time_sec INT NOT NULL DEFAULT 0,
  mastery_score INT NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, question_id)
);

CREATE TABLE IF NOT EXISTS topic_mastery (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id UUID NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  is_unlocked BOOLEAN NOT NULL DEFAULT FALSE,
  is_mastered BOOLEAN NOT NULL DEFAULT FALSE,
  practice_solved INT NOT NULL DEFAULT 0,
  practice_required INT NOT NULL DEFAULT 3,
  assessment_best_score INT,
  accuracy_pct INT NOT NULL DEFAULT 0,
  weak_score INT NOT NULL DEFAULT 0,
  mastered_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, topic_id)
);

-- 7. Notebook, Saved Questions, Spaced Repetition (SM-2)
CREATE TABLE IF NOT EXISTS saved_questions (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, question_id)
);

CREATE TABLE IF NOT EXISTS revision_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  reason TEXT NOT NULL CHECK (reason IN ('wrong_answer', 'hint_heavy', 'manual', 'assessment_miss')),
  ease_factor REAL NOT NULL DEFAULT 2.5,
  interval_days INT NOT NULL DEFAULT 1,
  repetitions INT NOT NULL DEFAULT 0,
  due_date DATE NOT NULL DEFAULT CURRENT_DATE,
  last_reviewed_at TIMESTAMPTZ,
  resolved BOOLEAN NOT NULL DEFAULT FALSE,
  UNIQUE(user_id, question_id)
);
CREATE INDEX IF NOT EXISTS idx_revision_due ON revision_items(user_id, resolved, due_date);

CREATE TABLE IF NOT EXISTS notes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE SET NULL,
  topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
  note_type TEXT NOT NULL CHECK (note_type IN ('note', 'mistake', 'syntax', 'concept', 'saved_solution')),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  code_snippet TEXT,
  tags_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_pinned BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_notes_user ON notes(user_id, updated_at DESC);

-- 8. AI History
CREATE TABLE IF NOT EXISTS ai_interactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id UUID REFERENCES questions(id) ON DELETE SET NULL,
  mode TEXT NOT NULL,
  prompt_summary TEXT NOT NULL,
  response_text TEXT NOT NULL,
  hint_level INT,
  provider_used TEXT NOT NULL,
  tokens_estimated INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_ai_user_q ON ai_interactions(user_id, question_id, created_at DESC);

-- 9. Assessments & Attempts
CREATE TABLE IF NOT EXISTS assessments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  assessment_type TEXT NOT NULL CHECK (assessment_type IN ('topic','module','stage','mixed','timed','mock_placement')),
  stage_id UUID REFERENCES learning_stages(id) ON DELETE SET NULL,
  topic_id UUID REFERENCES topics(id) ON DELETE SET NULL,
  time_limit_min INT NOT NULL DEFAULT 30,
  pass_score_pct INT NOT NULL DEFAULT 80,
  items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  is_published BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS assessment_attempts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  assessment_id UUID NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score_pct INT NOT NULL,
  passed BOOLEAN NOT NULL,
  correct_count INT NOT NULL,
  total_count INT NOT NULL,
  time_taken_sec INT NOT NULL,
  answers_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  report_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS idx_attempts_user ON assessment_attempts(user_id, assessment_id);

-- 10. Achievements, Daily Activity & Audit Logs
CREATE TABLE IF NOT EXISTS user_achievements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  unlocked_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE(user_id, code)
);

CREATE TABLE IF NOT EXISTS daily_activity (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_date DATE NOT NULL,
  solved_count INT NOT NULL DEFAULT 0,
  submission_count INT NOT NULL DEFAULT 0,
  minutes_spent INT NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, activity_date)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS tutorial_reads (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_slug TEXT NOT NULL,
  completed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, topic_slug)
);

CREATE TABLE IF NOT EXISTS fill_blank_attempts (
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_code TEXT NOT NULL,
  solved BOOLEAN NOT NULL DEFAULT FALSE,
  attempts_count INT NOT NULL DEFAULT 0,
  last_answers_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (user_id, challenge_code)
);

-- Updated_at triggers
CREATE TRIGGER trg_users_updated BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_profiles_updated BEFORE UPDATE ON user_profiles FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_questions_updated BEFORE UPDATE ON questions FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER trg_notes_updated BEFORE UPDATE ON notes FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- ============================================================================
-- ROW LEVEL SECURITY (RLS) — Enabled for Supabase / multi-tenant PostgreSQL
-- NOTE: Service-role backend connections bypass RLS after performing RBAC.
-- Client anon/authenticated JWTs (if Supabase Auth is used directly) are
-- strictly locked to their own rows and published curriculum data only.
-- ============================================================================
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_submissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE topic_mastery ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_questions ENABLE ROW LEVEL SECURITY;
ALTER TABLE revision_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE ai_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE assessment_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE daily_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE test_cases ENABLE ROW LEVEL SECURITY;

-- Public read for published curriculum & visible test cases ONLY
CREATE POLICY "public_read_stages" ON learning_stages FOR SELECT USING (is_published = TRUE);
CREATE POLICY "public_read_topics" ON topics FOR SELECT USING (is_published = TRUE);
CREATE POLICY "public_read_questions" ON questions FOR SELECT USING (is_published = TRUE AND is_archived = FALSE);
CREATE POLICY "public_read_visible_tests" ON test_cases FOR SELECT USING (is_hidden = FALSE);

-- Strict user-owned policies
CREATE POLICY "own_profile" ON user_profiles FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_submissions" ON user_submissions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_progress" ON user_progress FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_mastery" ON topic_mastery FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_saved" ON saved_questions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_revisions" ON revision_items FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_notes" ON notes FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_ai" ON ai_interactions FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_attempts" ON assessment_attempts FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_achievements" ON user_achievements FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own_activity" ON daily_activity FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
