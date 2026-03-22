// All roles in the system (Kenya-Ready, Production-Grade)
export const ALL_ROLES = [
  'super_admin',    // Platform-level administrator
  'admin',          // Managing Partner / Firm Admin
  'lawyer',         // Case management, strategy, assignments
  'paralegal',      // Drafting, research, assisting lawyers
  'clerk',          // Court filings, tracking filing status, registry work
  'secretary',      // Calendar, scheduling, client comms
  'process_server', // Document delivery, affidavits of service
  'finance',        // Billing, invoicing, financial reports
  'client',         // Portal access (read-only case status)
] as const;

export type Role = typeof ALL_ROLES[number];

// ─── Role permission matrix (Strict Boundaries) ───────────────────────────────────
export const PERMISSIONS = {
  // Platform / Tenants
  'tenant:read':          ['super_admin'],
  'tenant:manage':        ['super_admin'],

  // Cases (Full flow: Intake -> Filing -> Hearing -> Judgement)
  'case:read':            ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server', 'finance'],
  'case:create':          ['super_admin', 'admin', 'lawyer'],
  'case:update':          ['super_admin', 'admin', 'lawyer'],
  'case:update_status':   ['super_admin', 'admin', 'lawyer', 'clerk'], 
  'case:archive':         ['super_admin', 'admin', 'lawyer'],
  'case:delete':          ['super_admin'],

  // Tasks (Specific categories: filing, drafting, service, etc.)
  'task:read':            ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server', 'finance'],
  'task:create':          ['super_admin', 'admin', 'lawyer', 'paralegal'],
  'task:update_status':   ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server', 'finance'],
  'task:assign':          ['super_admin', 'admin', 'lawyer'],
  'task:feedback':        ['super_admin', 'admin', 'lawyer'],

  // Documents & Affidavits
  'document:read':        ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server'],
  'document:upload':      ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'process_server'], 
  'document:delete':      ['super_admin', 'admin', 'lawyer'],

  // Registry / Filing (Clerk Specific)
  'registry:manage':      ['super_admin', 'admin', 'clerk'],
  
  // Service of Process (Process Server Specific)
  'service:manage':       ['super_admin', 'admin', 'lawyer', 'process_server'],
  'service:upload_proof': ['super_admin', 'process_server', 'admin'],

  // Calendar & Hearings (Secretary Specific)
  'hearing:read':         ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server'],
  'hearing:create':       ['super_admin', 'admin', 'lawyer', 'secretary'],
  'hearing:update':       ['super_admin', 'admin', 'lawyer', 'secretary'],

  // Clients & Communication
  'client:read':          ['super_admin', 'admin', 'lawyer', 'paralegal', 'secretary', 'finance'],
  'client:create':        ['super_admin', 'admin', 'lawyer', 'secretary'],
  'client:update':        ['super_admin', 'admin', 'lawyer', 'secretary'],

  // Finance & Billing
  'finance:read':         ['super_admin', 'admin', 'finance'],
  'finance:manage':       ['super_admin', 'admin', 'finance'],

  // Analytics & Strategy
  'analytics:read':       ['super_admin', 'admin', 'lawyer'],

  // Team & RBAC
  'team:read':            ['super_admin', 'admin', 'lawyer'],
  'team:manage':          ['super_admin', 'admin'],

  // Profiles
  'profile:read_all':     ['super_admin', 'admin', 'lawyer'],
  'profile:read_own':     ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server', 'finance', 'client'],
  'profile:update_own':   ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server', 'finance', 'client'],
  'profile:manage':       ['super_admin', 'admin'],

  // Archive
  'archive:read':         ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk'],

  // Audit Logs
  'audit:read':           ['super_admin', 'admin'],
} as const;

export type Permission = keyof typeof PERMISSIONS;

export function hasPermission(role: Role, permission: Permission): boolean {
  return (PERMISSIONS[permission] as readonly string[]).includes(role);
}

// Role display metadata for professional UI
export const ROLE_META: Record<Role, { label: string; description: string; color: string }> = {
  super_admin:    { label: 'Super Admin',    description: 'Platform infrastructure control',           color: 'bg-slate-900 text-white' },
  admin:          { label: 'Managing Partner',description: 'Full firm management and oversight',        color: 'bg-red-700 text-white' },
  lawyer:         { label: 'Lawyer',         description: 'Legal strategy and case lead',              color: 'bg-blue-700 text-white' },
  paralegal:      { label: 'Paralegal',      description: 'Legal research and document drafting',      color: 'bg-indigo-600 text-white' },
  clerk:          { label: 'Court Clerk',    description: 'Registry filings and court coordination',   color: 'bg-amber-600 text-white' },
  secretary:      { label: 'Legal Secretary',description: 'Scheduling and client relations',           color: 'bg-emerald-600 text-white' },
  process_server: { label: 'Process Server', description: 'Document service and affidavits',           color: 'bg-orange-600 text-white' },
  finance:        { label: 'Finance Officer',description: 'Billing, invoicing, and firm accounts',     color: 'bg-teal-600 text-white' },
  client:         { label: 'Client',         description: 'External access to case progress',          color: 'bg-slate-500 text-white' },
};
