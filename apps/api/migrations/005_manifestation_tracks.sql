CREATE TABLE IF NOT EXISTS manifestation_tracks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  desire TEXT NOT NULL,
  underlying_fear TEXT,
  manifestation_script TEXT NOT NULL,
  affirmation TEXT NOT NULL,
  identity_shift TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_manifestation_tracks_user_created
  ON manifestation_tracks(user_id, created_at DESC);
