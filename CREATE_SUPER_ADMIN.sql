-- ============================================================
-- LEXDESK SUPER ADMIN UPGRADE (BULLETPROOF METHOD)
-- ============================================================
-- 1. Create the user in Supabase UI (Authentication -> Users)
--    Email: mokwamoffat@gmail.com
--    Password: Johnosiemo
-- 2. Run the script below to grant powers.
-- ============================================================

-- STEP 1: Ensure system tenant exists
INSERT INTO public.tenants (id, name, slug, status)
VALUES ('00000000-0000-0000-0000-000000000000', 'LexDesk Administration', 'lexdesk-admin', 'active')
ON CONFLICT (id) DO NOTHING;

-- STEP 2: Link user to tenant and grant Super Admin role
UPDATE public.users 
SET 
  role = 'super_admin',
  tenant_id = '00000000-0000-0000-0000-000000000000'
WHERE email = 'mokwamoffat@gmail.com';

-- VERIFICATION
SELECT email, role, tenant_id FROM public.users WHERE email = 'mokwamoffat@gmail.com';
