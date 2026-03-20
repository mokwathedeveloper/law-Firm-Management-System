-- ============================================================
-- Role Extension Migration (run AFTER main schema.sql)
-- Adds: clerk, secretary, process_server roles
-- ============================================================

-- 1. Update role CHECK constraint on users table
ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE users ADD CONSTRAINT users_role_check
  CHECK (role IN ('admin','lawyer','paralegal','clerk','secretary','process_server','client'));

-- 2. Role permissions reference table (documentation + future use)
CREATE TABLE IF NOT EXISTS role_permissions (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role        TEXT NOT NULL,
  permission  TEXT NOT NULL,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(role, permission)
);

-- Seed permissions matrix
INSERT INTO role_permissions (role, permission) VALUES
  -- admin: everything
  ('admin', 'case:read'), ('admin', 'case:create'), ('admin', 'case:update_status'),
  ('admin', 'case:archive'), ('admin', 'case:delete'),
  ('admin', 'task:read'), ('admin', 'task:create'), ('admin', 'task:update_status'),
  ('admin', 'document:read'), ('admin', 'document:upload'), ('admin', 'document:delete'),
  ('admin', 'hearing:read'), ('admin', 'hearing:create'), ('admin', 'hearing:update'),
  ('admin', 'client:read'), ('admin', 'client:create'), ('admin', 'client:update'),
  ('admin', 'analytics:read'), ('admin', 'team:read'), ('admin', 'team:manage'),
  ('admin', 'archive:read'),

  -- lawyer
  ('lawyer', 'case:read'), ('lawyer', 'case:create'), ('lawyer', 'case:update_status'),
  ('lawyer', 'case:archive'),
  ('lawyer', 'task:read'), ('lawyer', 'task:create'), ('lawyer', 'task:update_status'),
  ('lawyer', 'document:read'), ('lawyer', 'document:upload'), ('lawyer', 'document:delete'),
  ('lawyer', 'hearing:read'), ('lawyer', 'hearing:create'), ('lawyer', 'hearing:update'),
  ('lawyer', 'client:read'), ('lawyer', 'client:create'), ('lawyer', 'client:update'),
  ('lawyer', 'analytics:read'), ('lawyer', 'team:read'), ('lawyer', 'archive:read'),

  -- paralegal
  ('paralegal', 'case:read'),
  ('paralegal', 'task:read'), ('paralegal', 'task:create'), ('paralegal', 'task:update_status'),
  ('paralegal', 'document:read'), ('paralegal', 'document:upload'),
  ('paralegal', 'hearing:read'),
  ('paralegal', 'client:read'),
  ('paralegal', 'archive:read'),

  -- clerk: court filings + case status updates
  ('clerk', 'case:read'), ('clerk', 'case:update_status'),
  ('clerk', 'task:read'), ('clerk', 'task:update_status'),
  ('clerk', 'document:read'), ('clerk', 'document:upload'),
  ('clerk', 'hearing:read'),
  ('clerk', 'archive:read'),

  -- secretary: calendar + client communication
  ('secretary', 'case:read'),
  ('secretary', 'task:read'), ('secretary', 'task:update_status'),
  ('secretary', 'document:read'),
  ('secretary', 'hearing:read'), ('secretary', 'hearing:create'), ('secretary', 'hearing:update'),
  ('secretary', 'client:read'), ('secretary', 'client:create'), ('secretary', 'client:update'),

  -- process_server: document service + proof of service upload
  ('process_server', 'case:read'),
  ('process_server', 'task:read'), ('process_server', 'task:update_status'),
  ('process_server', 'document:read'), ('process_server', 'document:upload'),
  ('process_server', 'hearing:read'),

  -- client: read-only own case
  ('client', 'case:read'),
  ('client', 'document:read'),
  ('client', 'hearing:read')

ON CONFLICT (role, permission) DO NOTHING;

-- 3. Update handle_new_user trigger to support new roles
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  default_tenant_id UUID;
  user_role TEXT;
BEGIN
  -- Determine role from metadata (default: admin for first user of new tenant)
  user_role := COALESCE(NEW.raw_user_meta_data->>'role', 'admin');

  -- Validate role
  IF user_role NOT IN ('admin','lawyer','paralegal','clerk','secretary','process_server','client') THEN
    user_role := 'lawyer';
  END IF;

  -- Check if tenant_id was passed (for inviting existing firm members)
  IF NEW.raw_user_meta_data->>'tenant_id' IS NOT NULL THEN
    default_tenant_id := (NEW.raw_user_meta_data->>'tenant_id')::UUID;
  ELSE
    -- Create new tenant for first user (firm owner)
    INSERT INTO tenants (name, slug)
    VALUES (
      COALESCE(NEW.raw_user_meta_data->>'firm_name', 'My Law Firm'),
      LOWER(REPLACE(COALESCE(NEW.raw_user_meta_data->>'firm_name', 'firm-' || gen_random_uuid()::text), ' ', '-'))
    )
    RETURNING id INTO default_tenant_id;
    user_role := 'admin'; -- firm creator is always admin
  END IF;

  INSERT INTO users (id, tenant_id, email, full_name, role)
  VALUES (
    NEW.id,
    default_tenant_id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    user_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
