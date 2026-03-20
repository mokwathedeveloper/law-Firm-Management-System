-- ============================================================
-- FIX: Sidebar Visibility & User Profile 500 Error
-- ============================================================

-- 1. Update your user to have the 'admin' role so all permissions work.
-- Using the ID detected in your browser logs: ce43075b-258e-47bf-8857-f11ac1a0889e
UPDATE public.users 
SET role = 'admin' 
WHERE id = 'ce43075b-258e-47bf-8857-f11ac1a0889e';

-- 2. Refresh RLS Policies for the 'users' table.
-- This prevents the "500 Internal Server Error" when fetching the current user.
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view their own profile" ON public.users;
CREATE POLICY "Users can view their own profile" 
ON public.users FOR SELECT 
USING (auth.uid() = id);

DROP POLICY IF EXISTS "Users can update their own profile" ON public.users;
CREATE POLICY "Users can update their own profile" 
ON public.users FOR UPDATE 
USING (auth.uid() = id);

-- 3. Ensure the web application has permission to access the table
GRANT SELECT, UPDATE ON public.users TO authenticated;
GRANT SELECT, UPDATE ON public.users TO service_role;
