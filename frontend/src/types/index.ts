export const ALL_ROLES = [
  'super_admin',
  'admin',
  'lawyer',
  'paralegal',
  'clerk',
  'secretary',
  'process_server',
  'finance',
  'client',
] as const;

export type Role = typeof ALL_ROLES[number];

export type CaseStatus = 'INTAKE' | 'DRAFTING' | 'FILING' | 'SERVICE' | 'HEARING' | 'JUDGMENT' | 'CLOSED';
export type CasePriority = 'LOW' | 'MEDIUM' | 'HIGH' | 'URGENT';
export type TaskStatus = 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'COMPLETED';
export type TaskType = 'FILING' | 'DRAFTING' | 'COURT_ATTENDANCE' | 'DOCUMENT_SERVICE' | 'CLIENT_MEETING' | 'GENERAL';

export interface User {
  id: string;
  tenant_id: string;
  email: string;
  full_name?: string;
  role: Role;
  avatar_url?: string;
  permissions?: string[];
  password_reset_required: boolean;
}

export function can(user: User | null | undefined, permission: string): boolean {
  if (!user?.permissions) return false;
  return user.permissions.includes(permission);
}

export const ROLE_META: Record<Role, { label: string; color: string; description: string }> = {
  super_admin:    { label: 'Super Admin',    color: 'bg-slate-900 text-white',       description: 'Platform infrastructure control' },
  admin:          { label: 'Managing Partner',color: 'bg-red-700 text-white',        description: 'Full firm management and oversight' },
  lawyer:         { label: 'Lawyer',         color: 'bg-blue-700 text-white',        description: 'Legal strategy and case lead' },
  paralegal:      { label: 'Paralegal',      color: 'bg-indigo-600 text-white',      description: 'Legal research and document drafting' },
  clerk:          { label: 'Court Clerk',    color: 'bg-amber-600 text-white',      description: 'Registry filings and court coordination' },
  secretary:      { label: 'Legal Secretary',color: 'bg-emerald-600 text-white',      description: 'Scheduling and client relations' },
  process_server: { label: 'Process Server', color: 'bg-orange-600 text-white',      description: 'Document service and affidavits' },
  finance:        { label: 'Finance Officer',color: 'bg-teal-600 text-white',        description: 'Billing and invoicing' },
  client:         { label: 'Client',         color: 'bg-slate-500 text-white',       description: 'External access to case progress' },
};

export interface Tenant {
  id: string;
  name: string;
  slug: string;
  status: 'pending' | 'active' | 'suspended';
  created_at: string;
}

export interface Case {
  id: string;
  case_number: string;
  title: string;
  status: CaseStatus;
  priority: CasePriority;
  court?: string;
  client_id?: string;
  assigned_lawyer_id?: string;
  opened_at: string;
  closed_at?: string;
  created_at: string;
}

export interface Task {
  id: string;
  case_id?: string;
  title: string;
  description?: string;
  feedback?: string;
  status: TaskStatus;
  priority: CasePriority;
  type?: TaskType;
  assignee_id?: string;
  assigned_to?: User;
  due_date?: string;
  created_at: string;
}

export interface Client {
  id: string;
  full_name: string;
  email?: string;
  phone?: string;
  company?: string;
  notes?: string;
  created_at: string;
}

export interface Hearing {
  id: string;
  case_id: string;
  title: string;
  court?: string;
  scheduled_at: string;
  status: string;
  notes?: string;
}

export interface Document {
  id: string;
  case_id?: string;
  name: string;
  type: string;
  storage_path: string;
  size_bytes?: number;
  uploaded_by?: string;
  created_at: string;
}

export interface DashboardStats {
  activeCases: number;
  pendingTasks: number;
  upcomingHearings: number;
  totalClients: number;
  documentsUploaded: number;
}
