-- Sync Keycloak user to local database
INSERT INTO users (id, email, password_hash, first_name, last_name, role, is_active, email_verified, created_at, updated_at)
VALUES (
  '50ad371d-745d-47bc-bfb1-328dae3f7ecd',
  'admin@cardflow.local',
  'keycloak_managed', -- Password is managed by Keycloak
  'Admin',
  'User',
  'super_admin',
  true,
  true,
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  updated_at = NOW();