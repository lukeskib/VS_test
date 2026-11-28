ALTER TABLE auth_sessions
ADD COLUMN IF NOT EXISTS last_used_at TIMESTAMPTZ NOT NULL DEFAULT NOW();

CREATE INDEX IF NOT EXISTS idx_auth_sessions_last_used
  ON auth_sessions(last_used_at DESC);
