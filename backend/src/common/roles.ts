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
  'case:create':          ['admin', 'lawyer'],
  'case:update':          ['admin', 'lawyer'],
  'case:update_status':   ['admin', 'lawyer', 'clerk'], // Clerk updates to 'filing' or 'filed'
  'case:archive':         ['admin', 'lawyer'],
  'case:delete':          ['super_admin'],

  // Tasks (Specific categories: filing, drafting, service, etc.)
  'task:read':            ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server', 'finance'],
  'task:create':          ['admin', 'lawyer', 'paralegal'],
  'task:update_status':   ['admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server', 'finance'],
  'task:assign':          ['admin', 'lawyer'],
  'task:feedback':        ['admin', 'lawyer'],

  // Documents & Affidavits
  'document:read':        ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server'],
  'document:upload':      ['admin', 'lawyer', 'paralegal', 'clerk', 'process_server'], 
  'document:delete':      ['admin', 'lawyer'],

  // Registry / Filing (Clerk Specific)
  'registry:manage':      ['admin', 'clerk'],
  
  // Service of Process (Process Server Specific)
  'service:manage':       ['admin', 'lawyer', 'process_server'],
  'service:upload_proof': ['process_server', 'admin'],

  // Calendar & Hearings (Secretary Specific)
  'hearing:read':         ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server'],
  'hearing:create':       ['admin', 'lawyer', 'secretary'],
  'hearing:update':       ['admin', 'lawyer', 'secretary'],

  // Clients & Communication
  'client:read':          ['admin', 'lawyer', 'paralegal', 'secretary', 'finance'],
  'client:create':        ['admin', 'lawyer', 'secretary'],
  'client:update':        ['admin', 'lawyer', 'secretary'],

  // Finance & Billing
  'finance:read':         ['admin', 'finance'],
  'finance:manage':       ['admin', 'finance'],

  // Analytics & Strategy
  'analytics:read':       ['admin', 'lawyer'],

  // Team & RBAC
  'team:read':            ['admin', 'lawyer'],
  'team:manage':          ['admin'],

  // Profiles
  'profile:read_all':     ['admin', 'lawyer'],
  'profile:read_own':     ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server', 'finance', 'client'],
  'profile:update_own':   ['super_admin', 'admin', 'lawyer', 'paralegal', 'clerk', 'secretary', 'process_server', 'finance', 'client'],
  'profile:manage':       ['admin'],

  // Archive
  'archive:read':         ['admin', 'lawyer', 'paralegal', 'clerk'],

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
