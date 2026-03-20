-- ============================================================
-- Production Readiness Unified Migration
-- ============================================================

-- 1. Performance: Explicit Indexes for Foreign Keys (IF NOT EXISTS)
CREATE INDEX IF NOT EXISTS idx_users_tenant_id ON public.users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_clients_tenant_id ON public.clients(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cases_tenant_id ON public.cases(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cases_client_id ON public.cases(client_id);
CREATE INDEX IF NOT EXISTS idx_tasks_tenant_id ON public.tasks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tasks_case_id ON public.tasks(case_id);
CREATE INDEX IF NOT EXISTS idx_tasks_assignee_id ON public.tasks(assignee_id);
CREATE INDEX IF NOT EXISTS idx_documents_tenant_id ON public.documents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_documents_case_id ON public.documents(case_id);
CREATE INDEX IF NOT EXISTS idx_hearings_tenant_id ON public.hearings(tenant_id);
CREATE INDEX IF NOT EXISTS idx_hearings_case_id ON public.hearings(case_id);
CREATE INDEX IF NOT EXISTS idx_activities_tenant_id ON public.activities(tenant_id);
CREATE INDEX IF NOT EXISTS idx_activities_entity_id ON public.activities(entity_id);
CREATE INDEX IF NOT EXISTS idx_archives_tenant_id ON public.archives(tenant_id);

-- 2. Data Integrity: Ensure Tenant IDs are never NULL
ALTER TABLE public.clients ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE public.cases ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE public.tasks ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE public.documents ALTER COLUMN tenant_id SET NOT NULL;
ALTER TABLE public.hearings ALTER COLUMN tenant_id SET NOT NULL;

-- 3. Security: Refresh Helper Function
CREATE OR REPLACE FUNCTION public.get_tenant_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public AS $$
  SELECT tenant_id FROM public.users WHERE id = auth.uid();
$$;

-- 4. Security: Clean Slate for User Policies
DROP POLICY IF EXISTS "allow_self_read" ON public.users;
DROP POLICY IF EXISTS "allow_tenant_read" ON public.users;
DROP POLICY IF EXISTS "allow_self_update" ON public.users;
DROP POLICY IF EXISTS "users_update_policy" ON public.users;
DROP POLICY IF EXISTS "users_select_policy" ON public.users;
DROP POLICY IF EXISTS "tenant_isolation" ON public.users;

-- 5. Security: Create Modern Non-Recursive Policies
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_self_read" ON public.users
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "allow_tenant_read" ON public.users
  FOR SELECT USING (tenant_id = public.get_tenant_id());

CREATE POLICY "users_update_policy" ON public.users
  FOR UPDATE USING (
    id = auth.uid()
    OR
    (
      EXISTS (
        SELECT 1 FROM public.users
        WHERE id = auth.uid()
        AND role IN ('admin', 'super_admin')
        AND tenant_id = public.users.tenant_id
      )
    )
  );

-- 6. Ensure your specific user row is Admin
-- Replace ID if your user ID is different
UPDATE public.users
SET role = 'admin'
WHERE id = 'ce43075b-258e-47bf-8857-f11ac1a0889e';

-- 7. Audit Logging Fix
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "activities_insert_policy" ON public.activities;
CREATE POLICY "activities_insert_policy" ON public.activities
  FOR INSERT WITH CHECK (tenant_id = public.get_tenant_id());

-- 8. Grants
GRANT ALL ON public.users TO authenticated;
GRANT ALL ON public.users TO service_role;
