-- ============================================================
-- Fix: get_tenant_id() infinite recursion in RLS
-- The function queries users table which itself has RLS,
-- causing infinite recursion → 500 error.
-- Fix: use SECURITY DEFINER so it bypasses RLS when called.
-- ============================================================

CREATE OR REPLACE FUNCTION get_tenant_id()
RETURNS UUID LANGUAGE sql STABLE SECURITY DEFINER
SET search_path = public AS $$
  SELECT tenant_id FROM public.users WHERE id = auth.uid()
$$;

-- Also allow users to read their own profile row directly
-- (needed for useCurrentUser hook)
DROP POLICY IF EXISTS user_read_own ON users;
CREATE POLICY user_read_own ON users
  FOR SELECT USING (id = auth.uid() OR tenant_id = get_tenant_id());
