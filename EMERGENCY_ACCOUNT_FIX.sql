-- ============================================================
-- EMERGENCY ACCOUNT RECOVERY SCRIPT
-- RUN THIS IN THE SUPABASE SQL EDITOR IF YOU GET "UNAUTHORIZED"
-- ============================================================

-- This function will create or update your public profile to be a super_admin
-- so you can bypass tenant checks and access the system.

CREATE OR REPLACE FUNCTION public.ensure_super_admin(target_email TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- 1. Find the user in auth.users
  SELECT id INTO v_user_id FROM auth.users WHERE email = target_email;
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'User with email % not found in auth.users', target_email;
  END IF;

  -- 2. Upsert the profile in public.users
  INSERT INTO public.users (id, email, role, full_name, tenant_id)
  VALUES (
    v_user_id,
    target_email,
    'super_admin',
    'System Administrator',
    NULL -- super_admins don't need a specific tenant
  )
  ON CONFLICT (id) DO UPDATE 
  SET role = 'super_admin', tenant_id = NULL;

  RAISE NOTICE 'User % is now a super_admin in public.users', target_email;
END;
$$;

-- USAGE:
-- SELECT ensure_super_admin('your-email@example.com');
