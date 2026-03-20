-- ============================================================
-- PROD STEP 2: File & Document Security (Storage)
-- Paste this into Supabase SQL Editor and click RUN
-- ============================================================

-- 1. Remove old storage policies to prevent conflicts
DROP POLICY IF EXISTS "Tenant Isolation for Storage" ON storage.objects;

-- 2. Create the Production Storage Policy
-- This ensures that a user can only access files if the file belongs to a case 
-- within their own law firm.
-- Path expected: "documents/{case_id}/filename.pdf"
CREATE POLICY "Tenant Isolation for Storage" ON storage.objects
  FOR ALL TO authenticated
  USING (
    (
      -- Folder check: The first folder in the path must be a case_id that 
      -- exists in the user's tenant.
      EXISTS (
        SELECT 1 FROM public.cases
        WHERE id::text = (storage.foldername(name))[1]
        AND tenant_id = public.get_tenant_id()
      )
    )
    OR
    (
      -- Fallback: Check if folder name is exactly 'tenant_{your_id}'
      (storage.foldername(name))[1] = 'tenant_' || (public.get_tenant_id())::text
    )
  );
