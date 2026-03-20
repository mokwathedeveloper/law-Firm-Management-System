-- ============================================================
-- Management and Feedback Updates
-- ============================================================

-- 1. Update tenants table with status
ALTER TABLE tenants ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'suspended'));

-- 2. Update tasks table with feedback
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS feedback TEXT;

-- 3. Update users role check constraint
-- First drop existing constraint if it exists (need to know name, usually auto-generated)
-- We can also just update it by finding the name or dropping/re-creating.
-- In Supabase/PostgreSQL, we can check pg_constraint.
DO $$
DECLARE
    constraint_name TEXT;
BEGIN
    SELECT conname INTO constraint_name
    FROM pg_constraint
    WHERE conrelid = 'users'::regclass AND contype = 'c' AND consrc LIKE '%role%';

    IF constraint_name IS NOT NULL THEN
        EXECUTE 'ALTER TABLE users DROP CONSTRAINT ' || constraint_name;
    END IF;
END $$;

ALTER TABLE users ADD CONSTRAINT users_role_check 
CHECK (role IN ('super_admin','admin','lawyer','paralegal','clerk','secretary','process_server','client'));

-- 4. Update handle_new_user trigger to set role to 'lawyer' for first user
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public AS $$
DECLARE
  v_tenant_id UUID;
  v_role TEXT;
  v_firm_name TEXT;
  v_slug TEXT;
BEGIN
  v_role := COALESCE(NEW.raw_user_meta_data->>'role', 'lawyer');

  IF v_role NOT IN ('super_admin','admin','lawyer','paralegal','clerk','secretary','process_server','client') THEN
    v_role := 'lawyer';
  END IF;

  IF NEW.raw_user_meta_data->>'tenant_id' IS NOT NULL THEN
    -- Invited user joining existing tenant
    v_tenant_id := (NEW.raw_user_meta_data->>'tenant_id')::UUID;
  ELSE
    -- New firm signup — create tenant
    v_firm_name := COALESCE(NEW.raw_user_meta_data->>'firm_name', 'My Law Firm');
    v_slug := LOWER(REGEXP_REPLACE(v_firm_name, '\s+', '-', 'g')) || '-' || SUBSTRING(gen_random_uuid()::text, 1, 8);

    INSERT INTO public.tenants (name, slug, status)
    VALUES (v_firm_name, v_slug, 'pending')
    RETURNING id INTO v_tenant_id;

    -- The first user who creates the firm is a 'lawyer' (firm owner/admin)
    v_role := 'lawyer';
  END IF;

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
