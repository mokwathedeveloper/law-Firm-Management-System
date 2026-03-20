-- ============================================================
-- Storage Security & Tenant Isolation Fix
-- ============================================================

-- 1. Ensure the bucket exists and is private
-- (Note: In Supabase, this usually needs to be done via the UI or a specific API call,
-- but we can ensure policies are applied to the objects table)

-- 2. Objects RLS: Ensure only members of the tenant can access case documents
-- Files are stored as: documents/{case_id}/{filename} or cases/{case_id}/...
-- We join back to the cases table to check tenant ownership.

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Tenant Isolation for Storage" ON storage.objects;

CREATE POLICY "Tenant Isolation for Storage" ON storage.objects
  FOR ALL USING (
    (
      -- Extract the first part of the path (the case_id or similar)
      -- and verify it belongs to the user's tenant.
      -- This assumes a path structure like: documents/{case_id}/{name}
      EXISTS (
        SELECT 1 FROM public.cases
        WHERE id::text = (storage.foldername(name))[1]
        AND tenant_id = public.get_tenant_id()
      )
    )
    OR
    (
      -- Fallback for direct uploads or older structures
      -- If the path starts with 'tenant_{uuid}', check that UUID.
      (storage.foldername(name))[1] = 'tenant_' || (public.get_tenant_id())::text
    )
  );

-- 3. Simplified broad policy for development if the above is too restrictive
-- (UNCOMMENT ONLY FOR DEBUGGING)
-- CREATE POLICY "Allow authenticated access" ON storage.objects 
--   FOR ALL USING (auth.role() = 'authenticated');
