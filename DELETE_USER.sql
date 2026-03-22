-- ============================================================
-- LEXDESK SAFE USER REMOVAL SCRIPT
-- ============================================================
-- This script fixes foreign key constraints first, then deletes the user.
-- ============================================================

-- STEP 1: Fix constraints to allow deletion (Run once)
-- This ensures activities, cases, etc. don't block the user deletion

ALTER TABLE public.activities DROP CONSTRAINT IF EXISTS activities_user_id_fkey;
ALTER TABLE public.activities ADD CONSTRAINT activities_user_id_fkey 
  FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE public.cases DROP CONSTRAINT IF EXISTS cases_assigned_lawyer_id_fkey;
ALTER TABLE public.cases ADD CONSTRAINT cases_assigned_lawyer_id_fkey 
  FOREIGN KEY (assigned_lawyer_id) REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE public.tasks DROP CONSTRAINT IF EXISTS tasks_assignee_id_fkey;
ALTER TABLE public.tasks ADD CONSTRAINT tasks_assignee_id_fkey 
  FOREIGN KEY (assignee_id) REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE public.documents DROP CONSTRAINT IF EXISTS documents_uploaded_by_fkey;
ALTER TABLE public.documents ADD CONSTRAINT documents_uploaded_by_fkey 
  FOREIGN KEY (uploaded_by) REFERENCES public.users(id) ON DELETE SET NULL;

ALTER TABLE public.archives DROP CONSTRAINT IF EXISTS archives_archived_by_fkey;
ALTER TABLE public.archives ADD CONSTRAINT archives_archived_by_fkey 
  FOREIGN KEY (archived_by) REFERENCES public.users(id) ON DELETE SET NULL;


-- STEP 2: Delete the user by email
-- Replace 'super1@schoolos.com' with the target email
DELETE FROM auth.users 
WHERE email = 'super1@schoolos.com';
