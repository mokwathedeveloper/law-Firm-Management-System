import { BadRequestException } from '@nestjs/common';
import { CasesService } from '../../../cases/cases.service';
import { MOCK_CASE, TENANT_A, USER_LAWYER } from '../../mocks/factories';

const mockRepo = {
  findAll: jest.fn(),
  findById: jest.fn(),
  create: jest.fn(),
  updateStatus: jest.fn(),
};

const mockActivities = { log: jest.fn() };

describe('CasesService', () => {
  let service: CasesService;

  beforeEach(() => {
    jest.clearAllMocks();
    service = new CasesService(mockRepo as any, mockActivities as any);
  });

  // ── getCases ──────────────────────────────────────────────────────────────
  describe('getCases', () => {
    it('returns cases for the correct tenant', async () => {
      mockRepo.findAll.mockResolvedValue([MOCK_CASE]);
      const result = await service.getCases(TENANT_A);
      expect(mockRepo.findAll).toHaveBeenCalledWith(TENANT_A, 50, 0);
      expect(result).toHaveLength(1);
      expect(result[0].tenant_id).toBe(TENANT_A);
    });

    it('returns empty array when tenant has no cases', async () => {
      mockRepo.findAll.mockResolvedValue([]);
      const result = await service.getCases(TENANT_A);
      expect(result).toEqual([]);
    });
  });

  // ── createCase ────────────────────────────────────────────────────────────
  describe('createCase', () => {
    const input = { title: 'Smith vs State', case_number: 'CASE-001', priority: 'high' as any };

    it('creates a case and logs activity', async () => {
      mockRepo.create.mockResolvedValue(MOCK_CASE);
      const result = await service.createCase(input, TENANT_A, USER_LAWYER.id);

      expect(mockRepo.create).toHaveBeenCalledWith(input, TENANT_A);
      expect(mockActivities.log).toHaveBeenCalledWith(
        TENANT_A, USER_LAWYER.id, 'case.created', 'case', MOCK_CASE.id, MOCK_CASE.id,
        expect.objectContaining({ title: MOCK_CASE.title }),
      );
      expect(result.id).toBe(MOCK_CASE.id);
    });

    it('does NOT log activity if repo throws', async () => {
      mockRepo.create.mockRejectedValue(new BadRequestException('duplicate case number'));
      await expect(service.createCase(input, TENANT_A, USER_LAWYER.id)).rejects.toThrow('duplicate case number');
      expect(mockActivities.log).not.toHaveBeenCalled();
    });
  });

  // ── updateCaseStatus ──────────────────────────────────────────────────────
  describe('updateCaseStatus', () => {
    it('updates status and logs activity', async () => {
      const updated = { ...MOCK_CASE, status: 'filing' as any };
      mockRepo.updateStatus.mockResolvedValue(updated);

      const result = await service.updateCaseStatus(
        { id: MOCK_CASE.id, status: 'filing' as any }, TENANT_A, USER_LAWYER.id,
      );

      expect(result.status).toBe('filing');
      expect(mockActivities.log).toHaveBeenCalledWith(
        TENANT_A, USER_LAWYER.id, 'case.status_changed', 'case',
        MOCK_CASE.id, MOCK_CASE.id, { status: 'filing' },
      );
    });

    it('propagates repo error without logging', async () => {
      mockRepo.updateStatus.mockRejectedValue(new BadRequestException('not found'));
      await expect(
        service.updateCaseStatus({ id: 'bad-id', status: 'closed' as any }, TENANT_A, USER_LAWYER.id),
      ).rejects.toThrow('not found');
      expect(mockActivities.log).not.toHaveBeenCalled();
    });
  });

  // ── tenant isolation ──────────────────────────────────────────────────────
  describe('tenant isolation', () => {
    it('always passes tenant_id to repository — never queries without it', async () => {
      mockRepo.findAll.mockResolvedValue([]);
      await service.getCases(TENANT_A);
      const [calledTenant] = mockRepo.findAll.mock.calls[0];
      expect(calledTenant).toBe(TENANT_A);
      expect(calledTenant).not.toBe('tenant-bbbb-0000-0000-000000000002');
    });
  });
});
