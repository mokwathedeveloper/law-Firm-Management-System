-- ============================================================
-- LEXDESK ULTIMATE ACCOUNT RECOVERY (FIXED SCHEMA)
-- ============================================================
-- Run this in Supabase SQL Editor to fix BOTH:
-- 1. Login 400 Bad Request
-- 2. Profile "User Not Found" error
-- ============================================================

-- STEP 1: Ensure the admin tenant exists
INSERT INTO public.tenants (id, name, slug, status)
VALUES ('00000000-0000-0000-0000-000000000000', 'LexDesk Administration', 'lexdesk-admin', 'active')
ON CONFLICT (id) DO NOTHING;

-- STEP 2: Fix account confirmation and password
-- removed 'confirmed_at' as it is a system-generated column in new versions
UPDATE auth.users 
SET 
  email_confirmed_at = now(),
  last_sign_in_at = now(),
  encrypted_password = extensions.crypt('Johnosiemo', extensions.gen_salt('bf'))
WHERE email = 'mokwamoffat@gmail.com';

-- STEP 3: Sync profile with the CORRECT ID from Auth system
INSERT INTO public.users (id, tenant_id, email, full_name, role)
SELECT 
  id, 
  '00000000-0000-0000-0000-000000000000', 
  email, 
  'Moffat Mokwa', 
  'super_admin'
FROM auth.users 
WHERE email = 'mokwamoffat@gmail.com'
ON CONFLICT (id) DO UPDATE 
SET 
  role = 'super_admin',
  tenant_id = '00000000-0000-0000-0000-000000000000';

-- STEP 4: Verification check (Should return 1 row)
SELECT 'SUCCESS' as status, id, email, role FROM public.users WHERE email = 'mokwamoffat@gmail.com';
