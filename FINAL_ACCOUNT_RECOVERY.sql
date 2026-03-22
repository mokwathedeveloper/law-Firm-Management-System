-- ============================================================
-- LEXDESK FINAL ACCOUNT RECOVERY
-- ============================================================
-- Run this in Supabase SQL Editor to force-create your profile.
-- ============================================================

-- 1. Ensure the system firm exists
INSERT INTO public.tenants (id, name, slug, status)
VALUES ('00000000-0000-0000-0000-000000000000', 'LexDesk Administration', 'lexdesk-admin', 'active')
ON CONFLICT (id) DO NOTHING;

-- 2. Force-insert your profile (REPLACE the email if different)
INSERT INTO public.users (id, tenant_id, email, full_name, role)
SELECT 
  id, 
  '00000000-0000-0000-0000-000000000000', -- Link to Admin Firm
  email, 
  'System Administrator', 
  'super_admin'
FROM auth.users 
WHERE email = 'mokwamoffat@gmail.com'
ON CONFLICT (id) DO UPDATE 
SET 
  role = 'super_admin',
  tenant_id = '00000000-0000-0000-0000-000000000000';

-- 3. Verification - This should return 1 row
SELECT id, email, role, tenant_id FROM public.users WHERE email = 'mokwamoffat@gmail.com';
