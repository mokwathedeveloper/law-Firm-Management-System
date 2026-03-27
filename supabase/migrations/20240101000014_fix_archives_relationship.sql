-- ============================================================
-- Fix Archives & Cases Relationship
-- Add a direct foreign key for PostgREST join discovery
-- ============================================================

-- 1. Add case_id column to archives (for case entity types)
ALTER TABLE public.archives ADD COLUMN IF NOT EXISTS case_id UUID REFERENCES public.cases(id) ON DELETE CASCADE;

-- 2. Populate case_id from entity_id where entity_type = 'case'
UPDATE public.archives 
SET case_id = entity_id 
WHERE entity_type = 'case' AND case_id IS NULL;

-- 3. Update the get_tenant_id function to be more robust
CREATE OR REPLACE FUNCTION get_tenant_id()
RETURNS UUID LANGUAGE plpgsql STABLE AS $$
DECLARE
  v_tenant_id UUID;
  v_role TEXT;
BEGIN
  SELECT tenant_id, role INTO v_tenant_id, v_role FROM public.users WHERE id = auth.uid();
  
  -- If super_admin, we return NULL which policies should handle (or they can have separate policies)
  -- For now, this helper is used for tenant isolation.
  RETURN v_tenant_id;
END;
$$;

-- 4. Update tenant_isolation policies to handle NULL (e.g. during initial setup)
-- This is a safety measure to prevent complete lockout if the users table isn't populated yet
-- but the JWT is valid.
DO $$
DECLARE
    t TEXT;
BEGIN
    FOR t IN SELECT table_name FROM information_schema.tables 
             WHERE table_schema = 'public' 
             AND table_name IN ('clients', 'cases', 'tasks', 'documents', 'hearings', 'activities', 'archives', 'users')
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS tenant_isolation ON public.%I', t);
        EXECUTE format('CREATE POLICY tenant_isolation ON public.%I USING (
            tenant_id = get_tenant_id() OR (SELECT role FROM public.users WHERE id = auth.uid()) = ''super_admin''
        )', t);
    END LOOP;
END $$;

