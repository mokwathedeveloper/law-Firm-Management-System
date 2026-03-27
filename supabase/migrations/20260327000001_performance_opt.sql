-- ============================================================
-- PERFORMANCE OPTIMIZATION: JWT-based RLS
-- ============================================================

-- 1. Update the handle_new_user trigger to read from both user_metadata and app_metadata
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public AS $$
DECLARE
  v_tenant_id UUID;
  v_role TEXT;
  v_firm_name TEXT;
  v_slug TEXT;
  v_password_reset_required BOOLEAN;
BEGIN
  -- Check app_metadata first (trusted), then user_metadata (fallback for old signups)
  v_role := COALESCE(
    NEW.raw_app_meta_data->>'role', 
    NEW.raw_user_meta_data->>'role', 
    'lawyer'
  );

  v_password_reset_required := COALESCE(
    (NEW.raw_app_meta_data->>'password_reset_required')::BOOLEAN,
    (NEW.raw_user_meta_data->>'password_reset_required')::BOOLEAN,
    false
  );

  IF v_role NOT IN ('super_admin','admin','lawyer','paralegal','clerk','secretary','process_server','finance','client') THEN
    v_role := 'lawyer';
  END IF;

  IF NEW.raw_app_meta_data->>'tenant_id' IS NOT NULL THEN
    v_tenant_id := (NEW.raw_app_meta_data->>'tenant_id')::UUID;
  ELSIF NEW.raw_user_meta_data->>'tenant_id' IS NOT NULL THEN
    v_tenant_id := (NEW.raw_user_meta_data->>'tenant_id')::UUID;
  ELSE
    -- For new signups that don't have a tenant yet
    v_firm_name := COALESCE(NEW.raw_user_meta_data->>'firm_name', 'My Law Firm');
    v_slug := LOWER(REGEXP_REPLACE(v_firm_name, '\s+', '-', 'g')) || '-' || SUBSTRING(gen_random_uuid()::text, 1, 8);

    INSERT INTO public.tenants (name, slug, status)
    VALUES (v_firm_name, v_slug, 'pending')
    RETURNING id INTO v_tenant_id;

    v_role := 'admin';
  END IF;

  INSERT INTO public.users (id, tenant_id, email, full_name, role, password_reset_required)
  VALUES (
    NEW.id,
    v_tenant_id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    v_role,
    v_password_reset_required
  );

  -- IMPORTANT: If we generated a new tenant_id or role, we should sync it back to app_metadata 
  -- so it's in the JWT without a re-login. (Requires SECURITY DEFINER)
  -- But we can't easily update auth.users metadata here because it's in the middle of a trigger on it.
  -- Actually, we can update the NEW record in a BEFORE trigger, but this is an AFTER trigger.
  -- For LexDesk, the backend usually creates the user with correct metadata.

  RETURN NEW;
END;
$$;

-- 2. Optimize get_tenant_id() to use JWT claims
-- This eliminates a DB lookup per row in RLS policies.
CREATE OR REPLACE FUNCTION public.get_tenant_id()
RETURNS UUID LANGUAGE sql STABLE AS $$
  -- First try to get from app_metadata (preferred)
  -- Then fallback to user_metadata
  -- Then fallback to the expensive table lookup if absolutely necessary (e.g. for service role or initial setup)
  SELECT 
    COALESCE(
      (auth.jwt() -> 'app_metadata' ->> 'tenant_id')::UUID,
      (auth.jwt() -> 'user_metadata' ->> 'tenant_id')::UUID,
      (SELECT tenant_id FROM public.users WHERE id = auth.uid())
    )
$$;

-- 3. Add helper for role-based RLS too
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT LANGUAGE sql STABLE AS $$
  SELECT 
    COALESCE(
      auth.jwt() -> 'app_metadata' ->> 'role',
      auth.jwt() -> 'user_metadata' ->> 'role',
      (SELECT role FROM public.users WHERE id = auth.uid())
    )
$$;
