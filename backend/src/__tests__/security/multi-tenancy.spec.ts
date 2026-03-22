/**
 * CRITICAL: Multi-tenancy isolation tests.
 * These tests verify that no cross-tenant data leakage is possible
 * at the service layer. Every query MUST be scoped to tenant_id.
 */
import { CasesService } from '../../cases/cases.service';
import { TasksService } from '../../tasks/tasks.service';
import { ActivitiesService } from '../../common/activities.service';
import {
  TENANT_A, TENANT_B,
  USER_LAWYER, USER_TENANT_B,
  MOCK_CASE, MOCK_TASK,
} from '../mocks/factories';

const mockCasesRepo = { findAll: jest.fn(), findById: jest.fn(), create: jest.fn(), updateStatus: jest.fn() };
const mockTasksRepo = { findAll: jest.fn(), findByCase: jest.fn(), create: jest.fn(), updateStatus: jest.fn() };
const mockActivities = { log: jest.fn() };

describe('Multi-Tenancy Isolation', () => {
  let casesService: CasesService;
  let tasksService: TasksService;

  beforeEach(() => {
    jest.clearAllMocks();
    casesService = new CasesService(mockCasesRepo as any, mockActivities as any);
    tasksService = new TasksService(mockTasksRepo as any, mockActivities as any);
  });

  // ── Cases ─────────────────────────────────────────────────────────────────
  describe('Cases', () => {
    it('TENANT_A query never receives TENANT_B data', async () => {
      const tenantACases = [MOCK_CASE];
      const tenantBCases = [{ ...MOCK_CASE, id: 'case-b-001', tenant_id: TENANT_B }];

      mockCasesRepo.findAll.mockImplementation((tenantId: string) =>
        tenantId === TENANT_A ? tenantACases : tenantBCases,
      );

      const resultA = await casesService.getCases(TENANT_A);
      const resultB = await casesService.getCases(TENANT_B);

      expect(resultA.every(c => (c as any).tenant_id === TENANT_A)).toBe(true);
      expect(resultB.every(c => (c as any).tenant_id === TENANT_B)).toBe(true);
      expect(resultA.some(c => (c as any).tenant_id === TENANT_B)).toBe(false);
    });

    it('TENANT_B user cannot fetch TENANT_A case by ID', async () => {
      // Repo enforces tenant_id in WHERE clause — returns null for wrong tenant
      mockCasesRepo.findById.mockImplementation((id: string, tenantId: string) =>
        tenantId === TENANT_A ? MOCK_CASE : null,
      );

      const result = await casesService.getCase(MOCK_CASE.id, TENANT_B);
      expect(result).toBeNull();
    });

    it('createCase always stamps tenant_id from auth context, not input', async () => {
      mockCasesRepo.create.mockResolvedValue(MOCK_CASE);
      await casesService.createCase(
        { title: 'Injected Case', case_number: 'X-001' } as any,
        TENANT_A, // tenant comes from JWT, not user input
        USER_LAWYER.id,
      );
      const [, calledTenantId] = mockCasesRepo.create.mock.calls[0];
      expect(calledTenantId).toBe(TENANT_A);
    });
  });

  // ── Tasks ─────────────────────────────────────────────────────────────────
  describe('Tasks', () => {
    it('TENANT_B user cannot see TENANT_A tasks', async () => {
      mockTasksRepo.findAll.mockImplementation((tenantId: string) =>
        tenantId === TENANT_A ? [MOCK_TASK] : [],
      );

      const resultB = await tasksService.getTasks(TENANT_B);
      expect(resultB).toHaveLength(0);
    });

    it('assignTask stamps correct tenant_id', async () => {
      mockTasksRepo.create.mockResolvedValue(MOCK_TASK);
      await tasksService.assignTask(
        { case_id: 'case-0001', title: 'Task' } as any,
        TENANT_A,
        USER_LAWYER.id,
      );
      const [, calledTenantId] = mockTasksRepo.create.mock.calls[0];
      expect(calledTenantId).toBe(TENANT_A);
    });
  });

  // ── Activity log isolation ────────────────────────────────────────────────
  describe('Activity logs', () => {
    it('activity log always includes tenant_id', async () => {
      mockCasesRepo.create.mockResolvedValue(MOCK_CASE);
      await casesService.createCase({ title: 'T', case_number: 'C-1' } as any, TENANT_A, USER_LAWYER.id);

      const [loggedTenantId] = mockActivities.log.mock.calls[0];
      expect(loggedTenantId).toBe(TENANT_A);
    });

    it('TENANT_B activity log does not contain TENANT_A tenant_id', async () => {
      mockTasksRepo.create.mockResolvedValue({ ...MOCK_TASK, tenant_id: TENANT_B });
      await tasksService.assignTask({ case_id: 'c', title: 'T' } as any, TENANT_B, USER_TENANT_B.id);

      const [loggedTenantId] = mockActivities.log.mock.calls[0];
      expect(loggedTenantId).toBe(TENANT_B);
      expect(loggedTenantId).not.toBe(TENANT_A);
    });
  });
});
