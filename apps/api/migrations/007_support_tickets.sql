CREATE TABLE IF NOT EXISTS support_tickets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  category TEXT NOT NULL CHECK (category IN ('bug', 'safety', 'privacy', 'content', 'other')),
  priority TEXT NOT NULL CHECK (priority IN ('normal', 'urgent')),
  subject TEXT NOT NULL,
  details TEXT NOT NULL,
  triage_status TEXT NOT NULL DEFAULT 'new' CHECK (triage_status IN ('new', 'triaged', 'resolved', 'closed')),
  sla_target_hours INT NOT NULL CHECK (sla_target_hours BETWEEN 1 AND 720),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_support_tickets_user_created
  ON support_tickets(user_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_support_tickets_triage_created
  ON support_tickets(triage_status, created_at DESC);
