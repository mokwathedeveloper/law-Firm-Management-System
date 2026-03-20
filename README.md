# LexDesk — Law Firm Management System

Production-grade multi-tenant law firm management built with Next.js 15, NestJS, GraphQL, and Supabase.

## Stack

| Layer | Tech |
|---|---|
| Frontend | Next.js 15 (App Router), TypeScript, TailwindCSS |
| Backend | NestJS, GraphQL (Apollo), TypeScript |
| Database | Supabase PostgreSQL + RLS |
| Auth | Supabase Auth |
| Storage | Supabase Storage |

---

## Quick Start

### 1. Supabase Setup

1. Create a project at [supabase.com](https://supabase.com)
2. Run `backend/src/database/schema.sql` in the Supabase SQL editor
3. Create a storage bucket named `case-documents` (set to private)

### 2. Backend

```bash
cd backend
cp .env.example .env        # fill in SUPABASE_URL + SUPABASE_SERVICE_KEY
npm install
npm run start:dev           # runs on http://localhost:4000/graphql
```

### 3. Frontend

```bash
cd frontend
cp .env.local.example .env.local   # fill in SUPABASE_URL + SUPABASE_ANON_KEY
npm install
npm run dev                         # runs on http://localhost:3000
```

---

## Project Structure

```
law-Firm-Management-System/
├── backend/
│   └── src/
│       ├── app.module.ts
│       ├── main.ts
│       ├── database/          # Supabase client + schema.sql
│       ├── common/            # Guards, decorators
│       ├── auth/
│       ├── tenants/
│       ├── users/
│       ├── clients/           # resolver · service · dto · repository
│       ├── cases/             # resolver · service · dto · repository
│       ├── tasks/             # resolver · service · dto · repository
│       ├── documents/         # resolver · service · dto
│       ├── hearings/          # resolver · service · dto
│       ├── analytics/         # dashboard stats
│       └── archives/
│
└── frontend/
    └── src/
        ├── app/
        │   ├── layout.tsx
        │   ├── page.tsx           # → /dashboard redirect
        │   ├── login/
        │   ├── register/
        │   ├── dashboard/         # stats · pipeline · kanban · hearings
        │   ├── cases/
        │   │   ├── page.tsx       # cases table
        │   │   └── [id]/page.tsx  # case workspace (tabs)
        │   ├── clients/
        │   ├── tasks/
        │   ├── calendar/
        │   ├── documents/
        │   ├── archive/
        │   ├── team/
        │   ├── reports/
        │   └── settings/
        ├── components/
        │   ├── layout/            # Sidebar · TopBar
        │   ├── ui/                # StatCard · DataTable · Badge
        │   ├── shared/            # CommandPalette (⌘K)
        │   ├── cases/             # CaseTimeline
        │   ├── tasks/             # TaskKanban (drag & drop)
        │   ├── documents/         # DocumentsTable (upload)
        │   └── dashboard/         # CasePipeline · HearingsList
        ├── hooks/                 # useAuth · useCommandPalette
        ├── lib/                   # supabase · apollo · graphql queries
        ├── types/                 # shared TypeScript types
        ├── styles/                # globals.css
        └── middleware.ts          # auth route protection
```

---

## Key Features

- **Multi-tenant** — every table has `tenant_id` + PostgreSQL RLS policies
- **Case Workspace** — tabbed interface: Overview, Timeline, Tasks, Documents, Hearings, Notes, Team
- **Task Kanban** — drag & drop across To Do → In Progress → Review → Completed
- **Command Palette** — `⌘K` global search
- **Document Vault** — upload to Supabase Storage, signed URL access
- **Dashboard** — live stats, case pipeline bar chart, upcoming hearings, task board
- **Auth** — Supabase Auth with middleware-protected routes

---

## GraphQL Mutations

| Mutation | Description |
|---|---|
| `createCase` | Open a new case |
| `updateCaseStatus` | Move case through pipeline |
| `assignTask` | Create & assign a task to a case |
| `updateTaskStatus` | Move task on kanban |
| `createClient` | Add a client |
| `uploadDocument` | Register uploaded document |
| `scheduleHearing` | Add a court hearing |

## Design Tokens

| Token | Value |
|---|---|
| Primary | `#0F172A` |
| Accent (gold) | `#C9A227` |
| Success | `#16A34A` |
| Warning | `#F59E0B` |
| Danger | `#DC2626` |
| Font | Inter |
| Animation | 150–200ms ease-out |
