-- ============================================================
-- LEXDESK EMERGENCY ACCOUNT RECOVERY
-- ============================================================
-- 1. Ensure system tenant exists
INSERT INTO public.tenants (id, name, slug, status)
VALUES ('00000000-0000-0000-0000-000000000000', 'LexDesk Administration', 'lexdesk-admin', 'active')
ON CONFLICT (id) DO NOTHING;

-- 2. Update the Trigger to allow UI-created users
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_tenant_id UUID;
  v_role TEXT;
  v_admin_tenant_id UUID := '00000000-0000-0000-0000-000000000000';
BEGIN
  v_tenant_id := (NEW.raw_user_meta_data->>'tenant_id')::UUID;
  IF v_tenant_id IS NULL THEN
    v_tenant_id := v_admin_tenant_id;
  END IF;
  v_role := COALESCE(NEW.raw_user_meta_data->>'role', 'super_admin');
  INSERT INTO public.users (id, tenant_id, email, full_name, role)
  VALUES (NEW.id, v_tenant_id, NEW.email, COALESCE(NEW.raw_user_meta_data->>'full_name', 'System Admin'), v_role);
  RETURN NEW;
END;
$$;

-- 3. Cleanup existing broken users
DELETE FROM auth.users WHERE email = 'mokwamoffat@gmail.com';

-- 4. Manually confirm the user email (Run this AFTER creating the user in UI)
-- UPDATE auth.users 
-- SET 
--   email_confirmed_at = now(),
--   confirmed_at = now(),
--   last_sign_in_at = now()
-- WHERE email = 'mokwamoffat@gmail.com';

-- 5. FINAL STEP (MANDATORY):
-- Now go to Supabase Dashboard -> Authentication -> Users
-- Create user: mokwamoffat@gmail.com / Johnosiemo
-- (Uncheck 'Send Confirm Email')
-- The login will work immediately after that.
-- ============================================================
