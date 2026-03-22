-- ============================================================
-- ADDITIONAL PERFORMANCE INDEXES
-- ============================================================

-- Index for ordering hearings by date
CREATE INDEX IF NOT EXISTS idx_hearings_scheduled_at ON public.hearings(scheduled_at);

-- Indexes for frequently sorted/filtered columns
CREATE INDEX IF NOT EXISTS idx_cases_created_at ON public.cases(created_at);
CREATE INDEX IF NOT EXISTS idx_tasks_due_date ON public.tasks(due_date);
CREATE INDEX IF NOT EXISTS idx_activities_created_at ON public.activities(created_at);
CREATE INDEX IF NOT EXISTS idx_documents_created_at ON public.documents(created_at);

-- Combined index for tenant-scoped cases searching
CREATE INDEX IF NOT EXISTS idx_cases_tenant_id_title ON public.cases(tenant_id, title);
CREATE INDEX IF NOT EXISTS idx_cases_tenant_id_number ON public.cases(tenant_id, case_number);
