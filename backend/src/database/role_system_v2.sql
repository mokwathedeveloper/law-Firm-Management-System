-- ============================================================
-- Professional RBAC & Workflow Migration (Fixed for PG12+)
-- ============================================================

-- 1. Update users role check constraint
DO $$
DECLARE
    constraint_name TEXT;
BEGIN
    SELECT conname INTO constraint_name
    FROM pg_constraint
    WHERE conrelid = 'users'::regclass 
      AND contype = 'c' 
      AND pg_get_constraintdef(oid) LIKE '%role%';

    IF constraint_name IS NOT NULL THEN
        EXECUTE 'ALTER TABLE users DROP CONSTRAINT ' || constraint_name;
    END IF;
END $$;

ALTER TABLE users ADD CONSTRAINT users_role_check 
CHECK (role IN ('super_admin','admin','lawyer','paralegal','clerk','secretary','process_server','finance','client'));

-- 2. Update cases status check constraint (Kenya Context Workflow)
DO $$
DECLARE
    constraint_name TEXT;
BEGIN
    SELECT conname INTO constraint_name
    FROM pg_constraint
    WHERE conrelid = 'cases'::regclass 
      AND contype = 'c' 
      AND pg_get_constraintdef(oid) LIKE '%status%';

    IF constraint_name IS NOT NULL THEN
        EXECUTE 'ALTER TABLE cases DROP CONSTRAINT ' || constraint_name;
    END IF;
END $$;

ALTER TABLE cases ADD CONSTRAINT cases_status_check 
CHECK (status IN ('intake', 'drafting', 'filing', 'service', 'hearing', 'judgment', 'closed'));

-- 3. Enhance tasks with Type
ALTER TABLE tasks ADD COLUMN IF NOT EXISTS type TEXT DEFAULT 'general' 
CHECK (type IN ('filing', 'drafting', 'court_attendance', 'document_service', 'client_meeting', 'general'));

-- 4. Update handle_new_user trigger
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER
SET search_path = public AS $$
DECLARE
  v_tenant_id UUID;
  v_role TEXT;
  v_firm_name TEXT;
  v_slug TEXT;
BEGIN
  -- Default role is 'lawyer' for the creator, or as specified in meta
  v_role := COALESCE(NEW.raw_user_meta_data->>'role', 'lawyer');

  IF v_role NOT IN ('super_admin','admin','lawyer','paralegal','clerk','secretary','process_server','finance','client') THEN
    v_role := 'lawyer';
  END IF;

  IF NEW.raw_user_meta_data->>'tenant_id' IS NOT NULL THEN
    v_tenant_id := (NEW.raw_user_meta_data->>'tenant_id')::UUID;
  ELSE
    v_firm_name := COALESCE(NEW.raw_user_meta_data->>'firm_name', 'My Law Firm');
    v_slug := LOWER(REGEXP_REPLACE(v_firm_name, '\s+', '-', 'g')) || '-' || SUBSTRING(gen_random_uuid()::text, 1, 8);

    INSERT INTO public.tenants (name, slug, status)
    VALUES (v_firm_name, v_slug, 'pending')
    RETURNING id INTO v_tenant_id;

    -- The firm creator is the Admin (Managing Partner)
    v_role := 'admin';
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
