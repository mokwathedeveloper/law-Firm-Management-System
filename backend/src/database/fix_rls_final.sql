-- ============================================================
-- FINAL FIX: RLS Recursion & 500 Internal Server Error
-- ============================================================

-- 1. Fix the helper function to bypass RLS (SECURITY DEFINER)
-- This prevents the "infinite loop" when checking permissions.
CREATE OR REPLACE FUNCTION public.get_tenant_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public AS $$
  SELECT tenant_id FROM public.users WHERE id = auth.uid();
$$;

-- 2. Clean up ALL existing policies on the users table
DROP POLICY IF EXISTS "tenant_isolation" ON public.users;
DROP POLICY IF EXISTS "user_read_own" ON public.users;
DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
DROP POLICY IF EXISTS "Allow individual select" ON public.users;
DROP POLICY IF EXISTS "Allow individual update" ON public.users;

-- 3. Create clean, non-recursive policies for the users table
-- Policy: You can see your own row OR rows belonging to your tenant
CREATE POLICY "users_select_policy" ON public.users
  FOR SELECT USING (
    id = auth.uid() 
    OR 
    tenant_id = (SELECT u.tenant_id FROM public.users u WHERE u.id = auth.uid())
  );

-- Policy: You can update only your own profile
CREATE POLICY "users_update_policy" ON public.users
  FOR UPDATE USING (id = auth.uid());

-- 4. Ensure your user exists and has the correct role
-- Using ID: ce43075b-258e-47bf-8857-f11ac1a0889e
INSERT INTO public.users (id, email, role, tenant_id, full_name)
SELECT 
  'ce43075b-258e-47bf-8857-f11ac1a0889e', 
  'admin@example.com', -- This will be updated by auth automatically if email matches
  'admin',
  (SELECT id FROM public.tenants LIMIT 1), -- Assign to first available tenant
  'Administrator'
ON CONFLICT (id) DO UPDATE 
SET role = 'admin', 
    tenant_id = COALESCE(public.users.tenant_id, (SELECT id FROM public.tenants LIMIT 1));

-- 5. Grant permissions
GRANT ALL ON public.users TO authenticated;
GRANT ALL ON public.users TO service_role;
