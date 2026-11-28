CREATE TABLE IF NOT EXISTS operational_checks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  check_type TEXT NOT NULL CHECK (check_type IN (
    'safety_qa_audit',
    'privacy_deletion_drill',
    'crisis_resource_review',
    'support_triage_review'
  )),
  status TEXT NOT NULL CHECK (status IN ('passed', 'needs_followup')),
  notes TEXT,
  period_start DATE NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_operational_checks_user_created
  ON operational_checks(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_operational_checks_type_period
  ON operational_checks(check_type, period_start DESC);
