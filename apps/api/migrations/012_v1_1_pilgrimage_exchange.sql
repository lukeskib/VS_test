CREATE TABLE IF NOT EXISTS cohorts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  max_pilgrims INT NOT NULL DEFAULT 7 CHECK (max_pilgrims BETWEEN 1 AND 7),
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'active', 'completed', 'archived')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS cohort_memberships (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cohort_id UUID NOT NULL REFERENCES cohorts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  chamber_number INT NOT NULL CHECK (chamber_number BETWEEN 1 AND 7),
  threshold_goal TEXT NOT NULL,
  stars_earned INT NOT NULL DEFAULT 0 CHECK (stars_earned >= 0),
  stars_spent INT NOT NULL DEFAULT 0 CHECK (stars_spent >= 0),
  joined_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (cohort_id, user_id),
  UNIQUE (cohort_id, chamber_number)
);

CREATE TABLE IF NOT EXISTS constellation_vault (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  author_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  cohort_id UUID REFERENCES cohorts(id) ON DELETE SET NULL,
  source_belief_map_id UUID REFERENCES belief_maps(id) ON DELETE SET NULL,
  active_node INT NOT NULL CHECK (active_node BETWEEN 1 AND 9),
  active_tormentor INT CHECK (active_tormentor BETWEEN 10 AND 12),
  anonymized_fear TEXT NOT NULL,
  reframe_statement TEXT NOT NULL,
  action_taken TEXT NOT NULL,
  unlock_count INT NOT NULL DEFAULT 0 CHECK (unlock_count >= 0),
  is_approved BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS vault_unlocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  vault_card_id UUID NOT NULL REFERENCES constellation_vault(id) ON DELETE CASCADE,
  unlocked_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, vault_card_id)
);

CREATE TABLE IF NOT EXISTS star_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cohort_id UUID REFERENCES cohorts(id) ON DELETE SET NULL,
  delta INT NOT NULL,
  reason TEXT NOT NULL CHECK (reason IN ('loop_completed', 'vault_unlock', 'card_published')),
  reference_id UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vault_node_approved
  ON constellation_vault(active_node, is_approved);

CREATE INDEX IF NOT EXISTS idx_star_ledger_user
  ON star_ledger(user_id, created_at DESC);
