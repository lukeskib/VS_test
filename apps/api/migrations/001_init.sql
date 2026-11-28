CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT UNIQUE NOT NULL,
  lens_mode TEXT NOT NULL DEFAULT 'grounded' CHECK (lens_mode IN ('grounded', 'esoteric')),
  progression_state TEXT NOT NULL DEFAULT 'stray_cat' CHECK (progression_state IN ('stray_cat', 'observer', 'sovereign_architect')),
  birth_date_encrypted BYTEA,
  symbolic_seed INT CHECK (symbolic_seed BETWEEN 1 AND 9),
  memory_opt_in BOOLEAN NOT NULL DEFAULT FALSE,
  disclaimer_accepted_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS energy_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  log_date DATE NOT NULL DEFAULT CURRENT_DATE,
  mood_label TEXT NOT NULL,
  energy_level INT CHECK (energy_level BETWEEN 1 AND 10),
  emotional_intensity INT CHECK (emotional_intensity BETWEEN 1 AND 10),
  active_node INT CHECK (active_node BETWEEN 1 AND 9),
  active_tormentor INT CHECK (active_tormentor BETWEEN 10 AND 12),
  daily_reading_summary TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS belief_maps (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  energy_log_id UUID REFERENCES energy_logs(id) ON DELETE SET NULL,
  limiting_belief TEXT NOT NULL,
  counter_evidence TEXT,
  reframed_truth TEXT NOT NULL,
  identity_statement TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS ritual_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  ritual_type TEXT NOT NULL DEFAULT 'worst_case_best_case_reset',
  duration_seconds INT,
  completed BOOLEAN NOT NULL DEFAULT FALSE,
  post_ritual_reflection TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS sovereign_actions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  energy_log_id UUID REFERENCES energy_logs(id) ON DELETE SET NULL,
  action_text TEXT NOT NULL,
  due_date DATE NOT NULL DEFAULT CURRENT_DATE,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'skipped')),
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS memory_themes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  theme_category TEXT NOT NULL CHECK (theme_category IN ('trigger', 'belief', 'goal', 'breakthrough')),
  summary TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_energy_logs_user_date ON energy_logs(user_id, log_date DESC);
CREATE INDEX IF NOT EXISTS idx_actions_user_due_date ON sovereign_actions(user_id, due_date DESC);
CREATE INDEX IF NOT EXISTS idx_memory_themes_user_updated ON memory_themes(user_id, updated_at DESC);
