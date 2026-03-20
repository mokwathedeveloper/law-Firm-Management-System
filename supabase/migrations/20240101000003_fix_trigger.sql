-- ============================================================
-- Fix: handle_new_user trigger + RLS insert policies
-- Run this in Supabase SQL Editor
-- ============================================================

-- 1. Allow INSERT on tenants for the trigger (service role bypasses RLS,
--    but we also need anon/authenticated to be safe during trigger execution)
DROP POLICY IF EXISTS tenant_insert ON tenants;
CREATE POLICY tenant_insert ON tenants
  FOR INSERT WITH CHECK (true);

-- 2. Allow INSERT on users for the trigger
DROP POLICY IF EXISTS user_insert ON users;
CREATE POLICY user_insert ON users
  FOR INSERT WITH CHECK (true);

-- 3. Allow SELECT on tenants for users in same tenant
DROP POLICY IF EXISTS tenant_select ON tenants;
CREATE POLICY tenant_select ON tenants
  FOR SELECT USING (id = get_tenant_id());

-- 4. Rewrite trigger as SECURITY DEFINER with explicit search_path
--    to ensure it runs with full privileges and can insert into both tables
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public AS $$
DECLARE
  v_tenant_id UUID;
  v_role TEXT;
  v_firm_name TEXT;
  v_slug TEXT;
BEGIN
  v_role := COALESCE(NEW.raw_user_meta_data->>'role', 'admin');

  IF v_role NOT IN ('admin','lawyer','paralegal','clerk','secretary','process_server','client') THEN
    v_role := 'lawyer';
  END IF;

  IF NEW.raw_user_meta_data->>'tenant_id' IS NOT NULL THEN
    -- Invited user joining existing tenant
    v_tenant_id := (NEW.raw_user_meta_data->>'tenant_id')::UUID;
  ELSE
    -- New firm signup — create tenant
    v_firm_name := COALESCE(NEW.raw_user_meta_data->>'firm_name', 'My Law Firm');
    v_slug := LOWER(REGEXP_REPLACE(v_firm_name, '\s+', '-', 'g')) || '-' || SUBSTRING(gen_random_uuid()::text, 1, 8);

    INSERT INTO public.tenants (name, slug)
    VALUES (v_firm_name, v_slug)
    RETURNING id INTO v_tenant_id;

    v_role := 'admin';
  END IF;

  INSERT INTO public.users (id, tenant_id, email, full_name, role)
  VALUES (
    NEW.id,
    v_tenant_id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    v_role
  )
  ON CONFLICT (id) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
