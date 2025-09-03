-- Sync additional Keycloak user to local database
INSERT INTO users (id, email, password_hash, first_name, last_name, role, is_active, email_verified, created_at, updated_at)
VALUES (
  'c2a079ff-1a49-4e40-83f1-716aed253ea7',
  'admin2@cardflow.local',
  'keycloak_managed', -- Password is managed by Keycloak
  'Admin',
  'User2',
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