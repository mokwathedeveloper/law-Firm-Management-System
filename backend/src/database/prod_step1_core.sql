-- ============================================================
-- PROD STEP 1: Core Database Performance & Security
-- Paste this into Supabase SQL Editor and click RUN
-- ============================================================

-- 1. PERFORMANCE: Add indexes to make the system fast as it grows
CREATE INDEX IF NOT EXISTS idx_users_tenant_id ON public.users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_clients_tenant_id ON public.clients(tenant_id);
CREATE INDEX IF NOT EXISTS idx_cases_tenant_id ON public.cases(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tasks_tenant_id ON public.tasks(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tasks_case_id ON public.tasks(case_id);
CREATE INDEX IF NOT EXISTS idx_documents_tenant_id ON public.documents(tenant_id);
CREATE INDEX IF NOT EXISTS idx_hearings_tenant_id ON public.hearings(tenant_id);

-- 2. SECURITY: Fixed helper function (Prevents 500 Errors and recursion)
CREATE OR REPLACE FUNCTION public.get_tenant_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public AS $$
  SELECT tenant_id FROM public.users WHERE id = auth.uid();
$$;

-- 3. USER POLICIES: Clean slate and new secure policies
DROP POLICY IF EXISTS "allow_self_read" ON public.users;
DROP POLICY IF EXISTS "allow_tenant_read" ON public.users;
DROP POLICY IF EXISTS "users_update_policy" ON public.users;

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

CREATE POLICY "allow_self_read" ON public.users FOR SELECT USING (id = auth.uid());
CREATE POLICY "allow_tenant_read" ON public.users FOR SELECT USING (tenant_id = public.get_tenant_id());
CREATE POLICY "users_update_policy" ON public.users FOR UPDATE USING (
    id = auth.uid() OR (
      EXISTS (SELECT 1 FROM public.users WHERE id = auth.uid() AND role = 'admin' AND tenant_id = public.users.tenant_id)
    )
);

-- 4. AUDIT LOGS: Allow system to record activities securely
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "activities_insert_policy" ON public.activities;
CREATE POLICY "activities_insert_policy" ON public.activities FOR INSERT WITH CHECK (tenant_id = public.get_tenant_id());

-- 5. ADMIN SETUP: Ensure your account has Managing Partner access
-- ID from your logs: ce43075b-258e-47bf-8857-f11ac1a0889e
UPDATE public.users SET role = 'admin' WHERE id = 'ce43075b-258e-47bf-8857-f11ac1a0889e';

-- 6. PERMISSIONS: Grant access to system roles
GRANT ALL ON public.users TO authenticated;
GRANT ALL ON public.users TO service_role;
