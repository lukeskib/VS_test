CREATE TABLE IF NOT EXISTS beta_ops_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week_start DATE NOT NULL,
  invited_users INT NOT NULL CHECK (invited_users >= 0),
  active_users INT NOT NULL CHECK (active_users >= 0),
  survey_responses INT NOT NULL CHECK (survey_responses >= 0),
  interviews_completed INT NOT NULL CHECK (interviews_completed >= 0),
  top_priority TEXT NOT NULL CHECK (top_priority IN ('safety', 'clarity', 'retention', 'polish')),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_beta_ops_reviews_user_week
  ON beta_ops_reviews(user_id, week_start DESC);
