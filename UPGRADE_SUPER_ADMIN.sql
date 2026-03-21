-- ============================================================
-- LEXDESK SUPER ADMIN UPGRADE
-- ============================================================
-- INSTRUCTIONS:
-- 1. Get your User ID from Supabase (Authentication -> Users)
-- 2. Delete the text PASTE_YOUR_UUID_HERE below
-- 3. Paste your actual ID (keep the single quotes '')
-- 4. Run the query
-- ============================================================

-- STEP 1: Upgrade the User
UPDATE public.users 
SET role = 'super_admin' 
WHERE id = 'PASTE_YOUR_UUID_HERE';

-- STEP 2: Activate the Firm/Tenant
UPDATE public.tenants
SET status = 'active'
WHERE id = (
  SELECT tenant_id 
  FROM public.users 
  WHERE id = 'PASTE_YOUR_UUID_HERE'
);
