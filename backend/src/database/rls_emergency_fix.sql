-- ============================================================
-- EMERGENCY FIX: Disable RLS to resolve 500 Error
-- ============================================================

-- 1. Disable RLS on users table to break any possible loop
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;

-- 2. Drop all policies to start fresh
DROP POLICY IF EXISTS "tenant_isolation" ON public.users;
DROP POLICY IF EXISTS "user_read_own" ON public.users;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
DROP POLICY IF EXISTS "users_select_policy" ON public.users;
DROP POLICY IF EXISTS "users_update_policy" ON public.users;

-- 3. Ensure your specific user row is healthy
-- This will insert or update the row directly
INSERT INTO public.users (id, email, role, tenant_id, full_name)
VALUES (
  'ce43075b-258e-47bf-8857-f11ac1a0889e', 
  'admin@example.com', 
  'admin',
  (SELECT id FROM public.tenants LIMIT 1),
  'Administrator'
)
ON CONFLICT (id) DO UPDATE 
SET role = 'admin',
    tenant_id = EXCLUDED.tenant_id;

-- 4. Re-enable RLS with a GUARANTEED NON-RECURSIVE policy
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- SIMPLEST POLICY: Users can see themselves (No subqueries, no recursion)
CREATE POLICY "allow_self_read" ON public.users
  FOR SELECT USING (id = auth.uid());

-- POLICY: Users can see others in the same tenant (USES THE SECURITY DEFINER FUNCTION)
-- Because get_tenant_id() is SECURITY DEFINER, it doesn't trigger RLS itself.
CREATE POLICY "allow_tenant_read" ON public.users
  FOR SELECT USING (tenant_id = public.get_tenant_id());

-- POLICY: Users can update themselves
CREATE POLICY "allow_self_update" ON public.users
  FOR UPDATE USING (id = auth.uid());

-- 5. Final check on function
CREATE OR REPLACE FUNCTION public.get_tenant_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public AS $$
  SELECT tenant_id FROM public.users WHERE id = auth.uid();
$$;

-- 6. Grants
GRANT ALL ON public.users TO authenticated;
GRANT ALL ON public.users TO service_role;
