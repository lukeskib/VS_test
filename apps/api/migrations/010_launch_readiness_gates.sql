CREATE TABLE IF NOT EXISTS launch_readiness_gates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  gate_date DATE NOT NULL,
  decisions_locked BOOLEAN NOT NULL,
  backend_contracts_approved BOOLEAN NOT NULL,
  frontend_flows_approved BOOLEAN NOT NULL,
  legal_docs_drafted BOOLEAN NOT NULL,
  crisis_resources_configured BOOLEAN NOT NULL,
  analytics_schema_approved BOOLEAN NOT NULL,
  prompt_safety_owner TEXT,
  privacy_compliance_owner TEXT,
  support_triage_owner TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_launch_readiness_gates_user_created
  ON launch_readiness_gates(user_id, created_at DESC);
