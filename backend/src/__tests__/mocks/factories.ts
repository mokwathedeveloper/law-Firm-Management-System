import { User } from '../../users/user.type';
import { Case, CaseStatus, CasePriority } from '../../cases/case.entity';

// ─── Tenant fixtures ──────────────────────────────────────────────────────────
export const TENANT_A = 'tenant-aaaa-0000-0000-000000000001';
export const TENANT_B = 'tenant-bbbb-0000-0000-000000000002';

export const USER_ADMIN: User = {
  id: 'user-admin-0001',
  tenant_id: TENANT_A,
  email: 'admin@firma.com',
  full_name: 'Admin User',
  role: 'admin',
};

export const USER_LAWYER: User = {
  id: 'user-lawyer-0001',
  tenant_id: TENANT_A,
  email: 'lawyer@firma.com',
  full_name: 'Jane Lawyer',
  role: 'lawyer',
};

export const USER_PARALEGAL: User = {
  id: 'user-paralegal-0001',
  tenant_id: TENANT_A,
  email: 'para@firma.com',
  full_name: 'Bob Para',
  role: 'paralegal',
};

export const USER_CLERK: User = {
  id: 'user-clerk-0001',
  tenant_id: TENANT_A,
  email: 'clerk@firma.com',
  full_name: 'Alice Clerk',
  role: 'clerk',
};

export const USER_SECRETARY: User = {
  id: 'user-secretary-0001',
  tenant_id: TENANT_A,
  email: 'secretary@firma.com',
  full_name: 'Mary Secretary',
  role: 'secretary',
};

export const USER_PROCESS_SERVER: User = {
  id: 'user-ps-0001',
  tenant_id: TENANT_A,
  email: 'ps@firma.com',
  full_name: 'Tom Server',
  role: 'process_server',
};

export const USER_CLIENT: User = {
  id: 'user-client-0001',
  tenant_id: TENANT_A,
  email: 'client@example.com',
  full_name: 'John Client',
  role: 'client',
};

export const USER_TENANT_B: User = {
  id: 'user-tenant-b-0001',
  tenant_id: TENANT_B,
  email: 'other@firmb.com',
  full_name: 'Other Firm User',
  role: 'lawyer',
};

// ─── Case fixtures ────────────────────────────────────────────────────────────
export const MOCK_CASE = {
  id: 'case-0001',
  tenant_id: TENANT_A,
  case_number: 'CASE-2024-001',
  title: 'Smith vs State',
  status: 'intake' as CaseStatus,
  priority: 'high' as CasePriority,
  court: 'High Court Nairobi',
  client_id: 'client-0001',
  assigned_lawyer_id: USER_LAWYER.id,
  opened_at: '2024-01-10T09:00:00Z',
  created_at: '2024-01-10T09:00:00Z',
};

export const MOCK_TASK = {
  id: 'task-0001',
  tenant_id: TENANT_A,
  case_id: 'case-0001',
  title: 'File motion',
  status: 'todo',
  priority: 'high',
  assignee_id: USER_LAWYER.id,
  due_date: '2024-02-01T00:00:00Z',
  created_at: '2024-01-11T09:00:00Z',
};

export const MOCK_DOCUMENT = {
  id: 'doc-0001',
  tenant_id: TENANT_A,
  case_id: 'case-0001',
  name: 'Evidence_A.pdf',
  type: 'evidence',
  storage_path: 'cases/case-0001/evidence/Evidence_A.pdf',
  size_bytes: 204800,
  uploaded_by: USER_LAWYER.id,
  created_at: '2024-01-12T09:00:00Z',
};

export const MOCK_HEARING = {
  id: 'hearing-0001',
  tenant_id: TENANT_A,
  case_id: 'case-0001',
  title: 'Mention Hearing',
  court: 'High Court Nairobi',
  scheduled_at: '2024-03-15T09:00:00Z',
  status: 'scheduled',
  created_at: '2024-01-13T09:00:00Z',
};

// ─── Supabase mock builder ────────────────────────────────────────────────────
export function buildSupabaseMock(overrides: Record<string, unknown> = {}) {
  const chain = {
    select: jest.fn().mockReturnThis(),
    insert: jest.fn().mockReturnThis(),
    update: jest.fn().mockReturnThis(),
    delete: jest.fn().mockReturnThis(),
    eq: jest.fn().mockReturnThis(),
    neq: jest.fn().mockReturnThis(),
    gte: jest.fn().mockReturnThis(),
    order: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    range: jest.fn().mockReturnThis(),
    single: jest.fn().mockResolvedValue({ data: null, error: null }),
    maybeSingle: jest.fn().mockResolvedValue({ data: null, error: null }),
    then: jest.fn((onFulfilled) => {
      return Promise.resolve({ data: null, error: null }).then(onFulfilled);
    }),
    ...overrides,
  };
  return {
    from: jest.fn().mockReturnValue(chain),
    auth: {
      getUser: jest.fn().mockResolvedValue({ data: { user: null }, error: null }),
    },
    storage: {
      from: jest.fn().mockReturnValue({
        createSignedUrl: jest.fn().mockResolvedValue({ data: { signedUrl: 'https://signed.url/file' }, error: null }),
        upload: jest.fn().mockResolvedValue({ data: {}, error: null }),
      }),
    },
    _chain: chain,
  };
}

// ─── GQL execution context mock ───────────────────────────────────────────────
export function buildGqlContext(user: User) {
  return {
    getContext: () => ({ req: { headers: { authorization: 'Bearer mock-token' }, user } }),
    getHandler: () => ({}),
    getClass: () => ({}),
  };
}
