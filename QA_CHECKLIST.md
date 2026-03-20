# LexDesk — Production QA Checklist

## 1. Multi-Tenancy
- [ ] tenant_id present on: cases, tasks, documents, hearings, activities, archives, clients
- [ ] RLS policies active on all domain tables in Supabase
- [ ] Tenant A user cannot read Tenant B cases via direct URL
- [ ] Tenant A user cannot read Tenant B tasks/documents/hearings
- [ ] createCase stamps tenant_id from JWT, not from user input
- [ ] Activity logs are tenant-scoped
- [ ] Archive records are tenant-scoped

## 2. Authentication & Security
- [ ] Missing JWT returns 401
- [ ] Expired JWT returns 401
- [ ] Valid JWT with no user profile returns 401
- [ ] Valid JWT with no tenant_id returns 401
- [ ] Paralegal cannot call createCase mutation
- [ ] Paralegal cannot call archiveCase mutation
- [ ] Paralegal cannot call scheduleHearing mutation
- [ ] Client role cannot call any mutation
- [ ] Signed URLs expire after 1 hour
- [ ] Document storage_path is not guessable (includes case UUID)
- [ ] Open redirect in middleware uses hardcoded APP_URL

## 3. Case Management
- [ ] Create case with all required fields
- [ ] Create case with minimum required fields (title + case_number)
- [ ] Case number is unique per tenant
- [ ] Case status transitions: intake → filing → hearing → judgment → closed
- [ ] Closed case sets closed_at timestamp
- [ ] Archived case cannot be mutated (assertNotArchived guard)
- [ ] Case workspace loads all 7 tabs
- [ ] Case timeline shows real activity events
- [ ] Case right panel shows correct status/priority

## 4. Task System
- [ ] Assign task to case
- [ ] Assign task with due date and priority
- [ ] Drag task from To Do → In Progress (kanban)
- [ ] Drag task from In Progress → Review
- [ ] Drag task from Review → Completed
- [ ] Drag task over another task (not column header) resolves correctly
- [ ] Task count badges update after drag
- [ ] Task activity logged on create
- [ ] Task activity logged on status change

## 5. Document System
- [ ] Upload PDF file (≤20MB)
- [ ] Upload DOCX file
- [ ] Reject file type not in allowlist (e.g. .exe)
- [ ] Reject file >20MB
- [ ] Document linked to correct case_id
- [ ] Signed URL generated for valid document
- [ ] Signed URL request for other-tenant document returns 400
- [ ] Upload activity logged
- [ ] Document list shows name, type, size, upload date

## 6. Hearings & Calendar
- [ ] Schedule hearing with title, court, date
- [ ] Hearing appears in calendar page
- [ ] Hearing appears in dashboard upcoming hearings widget
- [ ] Hearing activity logged on create
- [ ] Past hearings do not appear in upcoming list
- [ ] Hearing linked to correct case_id

## 7. Dashboard
- [ ] Active Cases count excludes closed cases
- [ ] Pending Tasks count excludes completed tasks
- [ ] Upcoming Hearings count only future dates
- [ ] Case pipeline bar chart renders for all 5 stages
- [ ] Stat cards show skeleton loaders while loading
- [ ] Dashboard loads in <2 seconds

## 8. Archive System
- [ ] archiveCase sets case status to closed
- [ ] archiveCase inserts archive record
- [ ] archiveCase logs activity
- [ ] Archived cases appear in /archive page
- [ ] Attempting to update archived case returns ForbiddenException
- [ ] Archive is read-only (no edit/delete UI)

## 9. UX & Navigation
- [ ] Sidebar collapses and expands
- [ ] Active sidebar item is highlighted
- [ ] Command palette opens with ⌘K / Ctrl+K
- [ ] Command palette closes with Escape
- [ ] Command palette navigates to correct page
- [ ] TopBar shows real user initials (not hardcoded)
- [ ] Toast notifications appear on success/error
- [ ] Loading skeletons shown on all data-fetching pages
- [ ] Empty states shown when no data

## 10. Performance
- [ ] Cases list query <300ms (with 50-row limit)
- [ ] Dashboard stats query <300ms
- [ ] No N+1 queries in GraphQL (use Supabase joins, not nested resolvers)
- [ ] DB indexes present on tenant_id, case_id, scheduled_at
- [ ] Signed URL generation <500ms

## 11. Edge Cases
- [ ] Create case with duplicate case_number shows error
- [ ] Upload document to non-existent case returns 400
- [ ] Schedule hearing in the past (should warn or block)
- [ ] Task with no case_id (global task) handled gracefully
- [ ] User with no cases sees empty state (not error)
- [ ] Very long case title truncates in table
- [ ] Mobile viewport: sidebar collapses by default
