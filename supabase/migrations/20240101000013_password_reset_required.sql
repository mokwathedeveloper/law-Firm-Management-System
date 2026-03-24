-- Add password_reset_required column to users table
ALTER TABLE public.users 
ADD COLUMN IF NOT EXISTS password_reset_required BOOLEAN DEFAULT false;

-- Update the handle_new_user function to respect the flag from metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER AS $$
DECLARE
  v_tenant_id UUID;
  v_role TEXT;
  v_reset_required BOOLEAN;
BEGIN
  -- Get tenant_id, role, and reset flag from metadata
  v_tenant_id := (NEW.raw_user_meta_data->>'tenant_id')::UUID;
  v_role := COALESCE(NEW.raw_user_meta_data->>'role', 'lawyer');
  v_reset_required := COALESCE((NEW.raw_user_meta_data->>'password_reset_required')::BOOLEAN, false);

  -- Safety check: Professional legal systems require a Firm assignment
  IF v_tenant_id IS NULL AND v_role != 'super_admin' THEN
    RAISE EXCEPTION 'User must be assigned to a Law Firm (tenant_id missing)';
  END IF;

  -- Create user profile linked to the specific firm
  INSERT INTO public.users (id, tenant_id, email, full_name, role, password_reset_required)
  VALUES (
    NEW.id,
    v_tenant_id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', ''),
    v_role,
    v_reset_required
  );

  RETURN NEW;
END;
$$;
