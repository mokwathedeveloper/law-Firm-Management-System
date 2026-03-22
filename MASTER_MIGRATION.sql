-- ============================================================
-- LEXDESK MASTER MIGRATION SCRIPT (FIXED)
-- ============================================================
-- This script contains the COMPLETE database structure including:
-- 1. All Base Tables (Tenants, Users, Clients, Cases, Tasks, etc.)
-- 2. Professional Onboarding Logic (No public signup)
-- 3. Super Admin Role Support
-- 4. Data Integrity (Safe Deletion Rules)
-- 5. Multi-tenant RLS Policies
-- ============================================================

-- Tenants
CREATE TABLE IF NOT EXISTS tenants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  slug TEXT UNIQUE NOT NULL,
  plan TEXT DEFAULT 'starter',
  status TEXT DEFAULT 'active' CHECK (status IN ('pending', 'active', 'suspended')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Users (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT,
  role TEXT DEFAULT 'lawyer' CHECK (role IN ('super_admin','admin','lawyer','paralegal','clerk','secretary','process_server','finance','client')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clients
CREATE TABLE IF NOT EXISTS clients (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL,
  email TEXT,
  phone TEXT,
  company TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Cases
CREATE TABLE IF NOT EXISTS cases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  case_number TEXT NOT NULL,
  title TEXT NOT NULL,
  client_id UUID REFERENCES clients(id) ON DELETE SET NULL,
  court TEXT,
  status TEXT DEFAULT 'INTAKE' CHECK (status IN ('INTAKE','DRAFTING','FILING','SERVICE','HEARING','JUDGMENT','CLOSED')),
  priority TEXT DEFAULT 'MEDIUM' CHECK (priority IN ('LOW','MEDIUM','HIGH','URGENT')),
  assigned_lawyer_id UUID REFERENCES users(id) ON DELETE SET NULL,
  opened_at TIMESTAMPTZ DEFAULT NOW(),
  closed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(tenant_id, case_number)
);

-- Tasks
CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  case_id UUID REFERENCES cases(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  status TEXT DEFAULT 'TODO' CHECK (status IN ('TODO','IN_PROGRESS','REVIEW','COMPLETED')),
  priority TEXT DEFAULT 'MEDIUM' CHECK (priority IN ('LOW','MEDIUM','HIGH','URGENT')),
  assignee_id UUID REFERENCES users(id) ON DELETE SET NULL,
  due_date TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Documents
CREATE TABLE IF NOT EXISTS documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  case_id UUID REFERENCES cases(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  type TEXT DEFAULT 'DOCUMENT' CHECK (type IN ('DOCUMENT','EVIDENCE')),
  storage_path TEXT NOT NULL,
  size_bytes BIGINT,
  uploaded_by UUID REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Hearings
CREATE TABLE IF NOT EXISTS hearings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  case_id UUID NOT NULL REFERENCES cases(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  court TEXT,
  scheduled_at TIMESTAMPTZ NOT NULL,
  notes TEXT,
  status TEXT DEFAULT 'SCHEDULED' CHECK (status IN ('SCHEDULED','COMPLETED','ADJOURNED','CANCELLED')),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Activities (immutable audit log)
CREATE TABLE IF NOT EXISTS activities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  case_id UUID REFERENCES cases(id) ON DELETE SET NULL,
  user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  entity_type TEXT,
  entity_id UUID,
  metadata JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Archives
CREATE TABLE IF NOT EXISTS archives (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  entity_type TEXT NOT NULL,
  entity_id UUID NOT NULL,
  archived_by UUID REFERENCES users(id) ON DELETE SET NULL,
  reason TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- Indexes
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_cases_tenant        ON cases(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cases_status        ON cases(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_tasks_tenant        ON tasks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tasks_case          ON tasks(case_id);
CREATE INDEX IF NOT EXISTS idx_tasks_status        ON tasks(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_documents_case      ON documents(case_id);
CREATE INDEX IF NOT EXISTS idx_documents_tenant    ON documents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_hearings_tenant_date ON hearings(tenant_id, scheduled_at);
CREATE INDEX IF NOT EXISTS idx_activities_case     ON activities(case_id);
CREATE INDEX IF NOT EXISTS idx_activities_tenant   ON activities(tenant_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_clients_tenant      ON clients(tenant_id);
CREATE INDEX IF NOT EXISTS idx_archives_entity     ON archives(entity_id, entity_type);

-- ============================================================
-- Enable RLS
-- ============================================================
ALTER TABLE tenants    ENABLE ROW LEVEL SECURITY;
ALTER TABLE users      ENABLE ROW LEVEL SECURITY;
ALTER TABLE clients    ENABLE ROW LEVEL SECURITY;
ALTER TABLE cases      ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks      ENABLE ROW LEVEL SECURITY;
ALTER TABLE documents  ENABLE ROW LEVEL SECURITY;
ALTER TABLE hearings   ENABLE ROW LEVEL SECURITY;
ALTER TABLE activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE archives   ENABLE ROW LEVEL SECURITY;

-- ============================================================
-- RLS Policies — tenant isolation
-- ============================================================

-- Helper: get current user's tenant_id
CREATE OR REPLACE FUNCTION get_tenant_id()
RETURNS UUID LANGUAGE sql STABLE AS $$
  SELECT tenant_id FROM users WHERE id = auth.uid()
$$;

-- clients
DROP POLICY IF EXISTS tenant_isolation ON clients;
CREATE POLICY tenant_isolation ON clients
  USING (tenant_id = get_tenant_id());

-- cases
DROP POLICY IF EXISTS tenant_isolation ON cases;
CREATE POLICY tenant_isolation ON cases
  USING (tenant_id = get_tenant_id());

-- tasks
DROP POLICY IF EXISTS tenant_isolation ON tasks;
CREATE POLICY tenant_isolation ON tasks
  USING (tenant_id = get_tenant_id());

-- documents
DROP POLICY IF EXISTS tenant_isolation ON documents;
CREATE POLICY tenant_isolation ON documents
  USING (tenant_id = get_tenant_id());

-- hearings
DROP POLICY IF EXISTS tenant_isolation ON hearings;
CREATE POLICY tenant_isolation ON hearings
  USING (tenant_id = get_tenant_id());

-- activities
DROP POLICY IF EXISTS tenant_isolation ON activities;
CREATE POLICY tenant_isolation ON activities
  USING (tenant_id = get_tenant_id());

-- archives
DROP POLICY IF EXISTS tenant_isolation ON archives;
CREATE POLICY tenant_isolation ON archives
  USING (tenant_id = get_tenant_id());

-- users: can only see users in same tenant
DROP POLICY IF EXISTS tenant_isolation ON users;
CREATE POLICY tenant_isolation ON users
  USING (tenant_id = get_tenant_id());

-- ============================================================
-- Auto-create user profile on signup trigger
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_tenant_id UUID;
  v_role TEXT;
  v_admin_tenant_id UUID := '00000000-0000-0000-0000-000000000000';
BEGIN
  -- 1. Try to get tenant_id from metadata
  v_tenant_id := (NEW.raw_user_meta_data->>'tenant_id')::UUID;
  
  -- 2. Fallback: If no tenant provided (UI creation), assign to Admin Firm
  IF v_tenant_id IS NULL THEN
    v_tenant_id := v_admin_tenant_id;
  END IF;

  v_role := COALESCE(NEW.raw_user_meta_data->>'role', 'super_admin');

  -- Create user profile linked to the firm
  INSERT INTO public.users (id, tenant_id, email, full_name, role)
  VALUES (
    NEW.id,
    v_tenant_id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'System Administrator'),
    v_role
  );

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- RPC Functions for Analytics
-- ============================================================
CREATE OR REPLACE FUNCTION get_case_status_counts(t_id UUID)
RETURNS TABLE (status TEXT, count BIGINT) 
LANGUAGE plpgsql SECURITY DEFINER AS $$
BEGIN
  RETURN QUERY
  SELECT c.status, count(*)
  FROM public.cases c
  WHERE c.tenant_id = t_id
  GROUP BY c.status;
END;
$$;
