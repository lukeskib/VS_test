ALTER TABLE users
  ADD COLUMN IF NOT EXISTS password_verifier TEXT,
  ADD COLUMN IF NOT EXISTS password_updated_at TIMESTAMPTZ;

COMMENT ON COLUMN users.password_verifier IS
  'Salted password verifier; legacy rows remain NULL until support-assisted credential setup.';
