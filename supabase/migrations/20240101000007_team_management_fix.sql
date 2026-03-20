-- ============================================================
-- Production RBAC & Team Management Fix
-- ============================================================

-- 1. Update users policy to allow Admins to manage their tenant's team
DROP POLICY IF EXISTS "users_update_policy" ON public.users;

CREATE POLICY "users_update_policy" ON public.users
  FOR UPDATE USING (
    id = auth.uid() -- You can update yourself
    OR 
    (
      -- OR you are an admin in the same tenant
      EXISTS (
        SELECT 1 FROM public.users 
        WHERE id = auth.uid() 
        AND role IN ('admin', 'super_admin')
        AND tenant_id = public.users.tenant_id
      )
    )
  );

-- 2. Audit Logging Fix (Ensure activities can be inserted by anyone authenticated)
ALTER TABLE public.activities ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "activities_insert_policy" ON public.activities;
CREATE POLICY "activities_insert_policy" ON public.activities
  FOR INSERT WITH CHECK (tenant_id = public.get_tenant_id());
