export const SQLITE_SCHEMA = `
PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  email_verified INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS user_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  expires_at TEXT NOT NULL,
  revoked_at TEXT,
  ip_address TEXT,
  user_agent TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_sessions_user ON user_sessions(user_id);

CREATE TABLE IF NOT EXISTS learning_stages (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  stage_number INTEGER NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL DEFAULT 'code',
  order_index INTEGER NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS topics (
  id TEXT PRIMARY KEY,
  stage_id TEXT NOT NULL REFERENCES learning_stages(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  lesson_markdown TEXT NOT NULL DEFAULT '',
  syntax_examples_json TEXT NOT NULL DEFAULT '[]',
  dry_run_json TEXT NOT NULL DEFAULT '[]',
  common_pitfalls_json TEXT NOT NULL DEFAULT '[]',
  min_practice_required INTEGER NOT NULL DEFAULT 3,
  mastery_accuracy_threshold INTEGER NOT NULL DEFAULT 80,
  order_index INTEGER NOT NULL,
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_topics_stage ON topics(stage_id, order_index);

CREATE TABLE IF NOT EXISTS subtopics (
  id TEXT PRIMARY KEY,
  topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL DEFAULT '',
  order_index INTEGER NOT NULL DEFAULT 0,
  UNIQUE(topic_id, slug)
);

CREATE TABLE IF NOT EXISTS user_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  display_name TEXT NOT NULL,
  avatar_url TEXT,
  experience_level TEXT NOT NULL DEFAULT 'absolute_beginner',
  daily_goal INTEGER NOT NULL DEFAULT 2,
  current_stage_id TEXT REFERENCES learning_stages(id) ON DELETE SET NULL,
  current_topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
  streak_current INTEGER NOT NULL DEFAULT 0,
  streak_longest INTEGER NOT NULL DEFAULT 0,
  last_active_date TEXT,
  total_xp INTEGER NOT NULL DEFAULT 0,
  theme TEXT NOT NULL DEFAULT 'dark',
  preferred_std TEXT NOT NULL DEFAULT 'cpp17',
  onboarding_completed INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS questions (
  id TEXT PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  subtopic_id TEXT REFERENCES subtopics(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  statement TEXT NOT NULL,
  input_format TEXT NOT NULL,
  output_format TEXT NOT NULL,
  constraints_text TEXT NOT NULL,
  difficulty_level INTEGER NOT NULL CHECK (difficulty_level BETWEEN 1 AND 8),
  difficulty_band TEXT NOT NULL CHECK (difficulty_band IN ('easy', 'medium', 'hard')),
  expected_time_complexity TEXT NOT NULL,
  expected_space_complexity TEXT NOT NULL,
  starter_code TEXT NOT NULL,
  tags_json TEXT NOT NULL DEFAULT '[]',
  verification_status TEXT NOT NULL DEFAULT 'pending_verification',
  is_published INTEGER NOT NULL DEFAULT 1,
  is_archived INTEGER NOT NULL DEFAULT 0,
  created_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_questions_topic_diff ON questions(topic_id, difficulty_level);
CREATE INDEX IF NOT EXISTS idx_questions_band ON questions(difficulty_band);

CREATE TABLE IF NOT EXISTS test_cases (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  input_data TEXT NOT NULL,
  expected_output TEXT NOT NULL,
  explanation TEXT,
  is_hidden INTEGER NOT NULL DEFAULT 0,
  is_boundary INTEGER NOT NULL DEFAULT 0,
  order_index INTEGER NOT NULL DEFAULT 0,
  weight INTEGER NOT NULL DEFAULT 1
);
CREATE INDEX IF NOT EXISTS idx_test_cases_q ON test_cases(question_id, order_index);

CREATE TABLE IF NOT EXISTS hints (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  hint_order INTEGER NOT NULL,
  category TEXT NOT NULL,
  content TEXT NOT NULL,
  UNIQUE(question_id, hint_order)
);

CREATE TABLE IF NOT EXISTS editorials (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL UNIQUE REFERENCES questions(id) ON DELETE CASCADE,
  intuition TEXT NOT NULL,
  brute_force_json TEXT,
  improved_json TEXT,
  optimal_json TEXT NOT NULL,
  pseudocode TEXT NOT NULL,
  dry_run_markdown TEXT NOT NULL,
  key_takeaways_json TEXT NOT NULL DEFAULT '[]',
  common_mistakes_json TEXT NOT NULL DEFAULT '[]',
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reference_solutions (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  label TEXT NOT NULL DEFAULT 'Optimal',
  language_std TEXT NOT NULL DEFAULT 'cpp17',
  code TEXT NOT NULL,
  time_complexity TEXT NOT NULL,
  space_complexity TEXT NOT NULL,
  explanation TEXT NOT NULL DEFAULT '',
  verification_status TEXT NOT NULL DEFAULT 'pending_verification',
  is_primary INTEGER NOT NULL DEFAULT 1,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ref_sol_q ON reference_solutions(question_id);

CREATE TABLE IF NOT EXISTS solution_verifications (
  id TEXT PRIMARY KEY,
  reference_solution_id TEXT NOT NULL REFERENCES reference_solutions(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  status TEXT NOT NULL,
  generator_notes TEXT NOT NULL DEFAULT '',
  auditor_report_json TEXT NOT NULL DEFAULT '{}',
  test_engineer_cases_json TEXT NOT NULL DEFAULT '[]',
  compile_ok INTEGER NOT NULL DEFAULT 0,
  compile_output TEXT NOT NULL DEFAULT '',
  sample_passed INTEGER NOT NULL DEFAULT 0,
  sample_total INTEGER NOT NULL DEFAULT 0,
  hidden_passed INTEGER NOT NULL DEFAULT 0,
  hidden_total INTEGER NOT NULL DEFAULT 0,
  boundary_passed INTEGER NOT NULL DEFAULT 0,
  boundary_total INTEGER NOT NULL DEFAULT 0,
  overflow_check_ok INTEGER NOT NULL DEFAULT 1,
  max_time_ms INTEGER NOT NULL DEFAULT 0,
  provider_used TEXT NOT NULL,
  verified_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_verifications_q ON solution_verifications(question_id, created_at);

CREATE TABLE IF NOT EXISTS external_problem_refs (
  id TEXT PRIMARY KEY,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  platform TEXT NOT NULL,
  external_id TEXT NOT NULL,
  title TEXT NOT NULL,
  difficulty_label TEXT NOT NULL,
  section_label TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL,
  concept_tags_json TEXT NOT NULL DEFAULT '[]',
  attribution_note TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ext_refs_q ON external_problem_refs(question_id);

CREATE TABLE IF NOT EXISTS user_submissions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  language_std TEXT NOT NULL DEFAULT 'cpp17',
  status TEXT NOT NULL,
  passed_count INTEGER NOT NULL DEFAULT 0,
  total_count INTEGER NOT NULL DEFAULT 0,
  execution_time_ms INTEGER NOT NULL DEFAULT 0,
  memory_kb INTEGER NOT NULL DEFAULT 0,
  compile_output TEXT,
  failed_test_json TEXT,
  is_submit INTEGER NOT NULL DEFAULT 1,
  time_spent_sec INTEGER NOT NULL DEFAULT 0,
  hints_used INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_submissions_user_q ON user_submissions(user_id, question_id, created_at);

CREATE TABLE IF NOT EXISTS user_progress (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  status TEXT NOT NULL DEFAULT 'not_started',
  attempts_count INTEGER NOT NULL DEFAULT 0,
  best_time_ms INTEGER,
  hints_used_count INTEGER NOT NULL DEFAULT 0,
  first_solved_at TEXT,
  last_attempted_at TEXT,
  last_code TEXT,
  total_time_sec INTEGER NOT NULL DEFAULT 0,
  mastery_score INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, question_id)
);

CREATE TABLE IF NOT EXISTS topic_mastery (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_id TEXT NOT NULL REFERENCES topics(id) ON DELETE CASCADE,
  is_unlocked INTEGER NOT NULL DEFAULT 0,
  is_mastered INTEGER NOT NULL DEFAULT 0,
  practice_solved INTEGER NOT NULL DEFAULT 0,
  practice_required INTEGER NOT NULL DEFAULT 3,
  assessment_best_score INTEGER,
  accuracy_pct INTEGER NOT NULL DEFAULT 0,
  weak_score INTEGER NOT NULL DEFAULT 0,
  mastered_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, topic_id)
);

CREATE TABLE IF NOT EXISTS saved_questions (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  saved_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, question_id)
);

CREATE TABLE IF NOT EXISTS revision_items (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id TEXT NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  reason TEXT NOT NULL,
  ease_factor REAL NOT NULL DEFAULT 2.5,
  interval_days INTEGER NOT NULL DEFAULT 1,
  repetitions INTEGER NOT NULL DEFAULT 0,
  due_date TEXT NOT NULL,
  last_reviewed_at TEXT,
  resolved INTEGER NOT NULL DEFAULT 0,
  UNIQUE(user_id, question_id)
);
CREATE INDEX IF NOT EXISTS idx_revision_due ON revision_items(user_id, resolved, due_date);

CREATE TABLE IF NOT EXISTS notes (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id TEXT REFERENCES questions(id) ON DELETE SET NULL,
  topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
  note_type TEXT NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  code_snippet TEXT,
  tags_json TEXT NOT NULL DEFAULT '[]',
  is_pinned INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_notes_user ON notes(user_id, updated_at);

CREATE TABLE IF NOT EXISTS ai_interactions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id TEXT REFERENCES questions(id) ON DELETE SET NULL,
  mode TEXT NOT NULL,
  prompt_summary TEXT NOT NULL,
  response_text TEXT NOT NULL,
  hint_level INTEGER,
  provider_used TEXT NOT NULL,
  tokens_estimated INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_ai_user_q ON ai_interactions(user_id, question_id, created_at);

CREATE TABLE IF NOT EXISTS assessments (
  id TEXT PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  assessment_type TEXT NOT NULL,
  stage_id TEXT REFERENCES learning_stages(id) ON DELETE SET NULL,
  topic_id TEXT REFERENCES topics(id) ON DELETE SET NULL,
  time_limit_min INTEGER NOT NULL DEFAULT 30,
  pass_score_pct INTEGER NOT NULL DEFAULT 80,
  items_json TEXT NOT NULL DEFAULT '[]',
  is_published INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS assessment_attempts (
  id TEXT PRIMARY KEY,
  assessment_id TEXT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  score_pct INTEGER NOT NULL,
  passed INTEGER NOT NULL,
  correct_count INTEGER NOT NULL,
  total_count INTEGER NOT NULL,
  time_taken_sec INTEGER NOT NULL,
  answers_json TEXT NOT NULL DEFAULT '{}',
  report_json TEXT NOT NULL DEFAULT '{}',
  completed_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE INDEX IF NOT EXISTS idx_attempts_user ON assessment_attempts(user_id, assessment_id);

CREATE TABLE IF NOT EXISTS user_achievements (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  code TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  unlocked_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE(user_id, code)
);

CREATE TABLE IF NOT EXISTS daily_activity (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_date TEXT NOT NULL,
  solved_count INTEGER NOT NULL DEFAULT 0,
  submission_count INTEGER NOT NULL DEFAULT 0,
  minutes_spent INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (user_id, activity_date)
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id TEXT PRIMARY KEY,
  actor_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT NOT NULL,
  entity_id TEXT,
  metadata_json TEXT NOT NULL DEFAULT '{}',
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS tutorial_reads (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  topic_slug TEXT NOT NULL,
  completed_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, topic_slug)
);

CREATE TABLE IF NOT EXISTS fill_blank_attempts (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  challenge_code TEXT NOT NULL,
  solved INTEGER NOT NULL DEFAULT 0,
  attempts_count INTEGER NOT NULL DEFAULT 0,
  last_answers_json TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  PRIMARY KEY (user_id, challenge_code)
);
`;
