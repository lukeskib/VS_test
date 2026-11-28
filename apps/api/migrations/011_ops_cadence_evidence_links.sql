ALTER TABLE operational_checks
  ADD COLUMN IF NOT EXISTS evidence_url TEXT;

ALTER TABLE launch_readiness_gates
  ADD COLUMN IF NOT EXISTS evidence_links JSONB NOT NULL DEFAULT '{}'::jsonb;
