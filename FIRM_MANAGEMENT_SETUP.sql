-- ============================================================
-- LEXDESK PROFESSIONAL SETUP SCRIPT
-- ============================================================
-- Run this in your Supabase SQL Editor to enable:
-- 1. Firm Status (Active/Suspended)
-- 2. Super Admin Role Support
-- 3. Professional Admin-led Onboarding
-- ============================================================

-- 1. Update the Tenants table to include Status
DO $$ 
BEGIN 
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='tenants' AND column_name='status') THEN
    ALTER TABLE public.tenants ADD COLUMN status TEXT DEFAULT 'active' CHECK (status IN ('pending', 'active', 'suspended'));
  END IF;
END $$;

-- 2. Update the Users table to allow the Super Admin role
ALTER TABLE public.users 
DROP CONSTRAINT IF EXISTS users_role_check;

ALTER TABLE public.users 
ADD CONSTRAINT users_role_check 
CHECK (role IN ('super_admin','admin','lawyer','paralegal','clerk','secretary','process_server','finance','client'));

-- 3. Update the Signup Trigger to the Professional "Invite-Only" model
-- This function ensures users can only be created if linked to a Firm
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_tenant_id UUID;
  v_role TEXT;
BEGIN
  -- Get tenant_id and role from metadata (provided by Admin during account creation)
  v_tenant_id := (NEW.raw_user_meta_data->>'tenant_id')::UUID;
  v_role := COALESCE(NEW.raw_user_meta_data->>'role', 'lawyer');

  -- Safety check: Professional legal systems require a Firm assignment
  IF v_tenant_id IS NULL THEN
    RAISE EXCEPTION 'User must be assigned to a Law Firm (tenant_id missing)';
  END IF;

  -- Create user profile linked to the specific firm
  INSERT INTO public.users (id, tenant_id, email, full_name, role)
  VALUES (
    NEW.id,
    v_tenant_id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    v_role
  );

  RETURN NEW;
END;
$$;
