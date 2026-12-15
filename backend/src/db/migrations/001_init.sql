-- MASHLE Database Schema (PostgreSQL / Neon)

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  weight_kg REAL NOT NULL DEFAULT 60,
  height_cm REAL NOT NULL DEFAULT 165,
  age INTEGER NOT NULL DEFAULT 22,
  gender VARCHAR(10) NOT NULL DEFAULT 'male',
  activity_level VARCHAR(20) NOT NULL DEFAULT 'light',
  xp INTEGER NOT NULL DEFAULT 0,
  level INTEGER NOT NULL DEFAULT 1,
  streak_count INTEGER NOT NULL DEFAULT 0,
  last_activity_date DATE,
  hearts INTEGER NOT NULL DEFAULT 5,
  hearts_updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  preferences JSONB NOT NULL DEFAULT '{"darkMode": false, "soundEnabled": true, "hapticsEnabled": true}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS units (
  id SERIAL PRIMARY KEY,
  order_index INTEGER NOT NULL UNIQUE,
  title VARCHAR(120) NOT NULL,
  description TEXT NOT NULL,
  color VARCHAR(20) NOT NULL,
  icon VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS levels (
  id SERIAL PRIMARY KEY,
  unit_id INTEGER NOT NULL REFERENCES units(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL,
  title VARCHAR(120) NOT NULL,
  xp_reward INTEGER NOT NULL DEFAULT 20,
  icon VARCHAR(40) NOT NULL,
  UNIQUE (unit_id, order_index)
);

CREATE TABLE IF NOT EXISTS questions (
  id SERIAL PRIMARY KEY,
  level_id INTEGER NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL,
  type VARCHAR(30) NOT NULL,
  intro_title VARCHAR(150),
  intro_body TEXT,
  prompt TEXT NOT NULL,
  payload JSONB NOT NULL,
  answer JSONB NOT NULL,
  explanation TEXT NOT NULL,
  UNIQUE (level_id, order_index)
);

CREATE TABLE IF NOT EXISTS muscle_groups (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(40) NOT NULL UNIQUE,
  name_id VARCHAR(80) NOT NULL,
  body_side VARCHAR(10) NOT NULL, -- 'front' | 'back'
  description TEXT NOT NULL,
  recovery_hours INTEGER NOT NULL DEFAULT 48
);

CREATE TABLE IF NOT EXISTS exercises (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(60) NOT NULL UNIQUE,
  name VARCHAR(120) NOT NULL,
  category VARCHAR(20) NOT NULL, -- 'strength' | 'warmup' | 'cooldown'
  difficulty VARCHAR(20) NOT NULL DEFAULT 'pemula',
  description TEXT NOT NULL,
  primary_muscles JSONB NOT NULL DEFAULT '[]'::jsonb,
  secondary_muscles JSONB NOT NULL DEFAULT '[]'::jsonb,
  steps JSONB NOT NULL DEFAULT '[]'::jsonb,
  common_mistakes JSONB NOT NULL DEFAULT '[]'::jsonb,
  animation_data JSONB NOT NULL,
  duration_sec INTEGER NOT NULL DEFAULT 30
);

CREATE TABLE IF NOT EXISTS foods (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  category VARCHAR(40) NOT NULL,
  serving_size VARCHAR(60) NOT NULL,
  protein_g REAL NOT NULL,
  carbs_g REAL NOT NULL,
  calories INTEGER NOT NULL,
  benefits TEXT NOT NULL,
  pre_workout_tip TEXT NOT NULL,
  post_workout_tip TEXT NOT NULL,
  icon_name VARCHAR(40) NOT NULL
);

CREATE TABLE IF NOT EXISTS user_progress (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  level_id INTEGER NOT NULL REFERENCES levels(id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  stars INTEGER NOT NULL DEFAULT 0,
  best_accuracy INTEGER NOT NULL DEFAULT 0,
  attempts INTEGER NOT NULL DEFAULT 0,
  completed_at TIMESTAMPTZ,
  UNIQUE (user_id, level_id)
);

CREATE TABLE IF NOT EXISTS question_reviews (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  question_id INTEGER NOT NULL REFERENCES questions(id) ON DELETE CASCADE,
  box INTEGER NOT NULL DEFAULT 1,
  wrong_count INTEGER NOT NULL DEFAULT 0,
  next_review_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  last_reviewed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, question_id)
);

CREATE TABLE IF NOT EXISTS workout_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  exercise_id INTEGER REFERENCES exercises(id) ON DELETE SET NULL,
  sets INTEGER NOT NULL DEFAULT 1,
  reps INTEGER NOT NULL DEFAULT 10,
  weight_kg REAL NOT NULL DEFAULT 0,
  duration_sec INTEGER NOT NULL DEFAULT 0,
  notes TEXT,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS muscle_recovery (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  muscle_slug VARCHAR(40) NOT NULL REFERENCES muscle_groups(slug) ON DELETE CASCADE,
  last_trained_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, muscle_slug)
);

CREATE TABLE IF NOT EXISTS user_routines (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(120) NOT NULL,
  goal VARCHAR(30) NOT NULL,
  days_per_week INTEGER NOT NULL,
  split_type VARCHAR(40) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_routine_sessions (
  id SERIAL PRIMARY KEY,
  routine_id INTEGER NOT NULL REFERENCES user_routines(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  order_index INTEGER NOT NULL,
  day_label VARCHAR(80) NOT NULL,
  focus VARCHAR(100) NOT NULL,
  exercises JSONB NOT NULL,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS badges (
  id SERIAL PRIMARY KEY,
  slug VARCHAR(60) NOT NULL UNIQUE,
  title VARCHAR(100) NOT NULL,
  description TEXT NOT NULL,
  icon VARCHAR(40) NOT NULL,
  criteria_type VARCHAR(40) NOT NULL,
  criteria_value INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE IF NOT EXISTS user_badges (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge_id INTEGER NOT NULL REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, badge_id)
);

CREATE TABLE IF NOT EXISTS xp_logs (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  source VARCHAR(60) NOT NULL,
  amount INTEGER NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_levels_unit ON levels(unit_id);
CREATE INDEX IF NOT EXISTS idx_questions_level ON questions(level_id);
CREATE INDEX IF NOT EXISTS idx_user_progress_user ON user_progress(user_id);
CREATE INDEX IF NOT EXISTS idx_question_reviews_due ON question_reviews(user_id, next_review_at);
CREATE INDEX IF NOT EXISTS idx_workout_logs_user ON workout_logs(user_id, logged_at);
CREATE INDEX IF NOT EXISTS idx_xp_logs_user_date ON xp_logs(user_id, created_at);
