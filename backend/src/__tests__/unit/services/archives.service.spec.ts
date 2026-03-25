import { ForbiddenException, BadRequestException } from '@nestjs/common';
import { ArchivesService } from '../../../archives/archives.service';
import { buildSupabaseMock, TENANT_A, USER_ADMIN, MOCK_CASE } from '../../mocks/factories';

const mockActivities = { log: jest.fn() };

describe('ArchivesService', () => {
  let service: ArchivesService;
  let supabase: ReturnType<typeof buildSupabaseMock>;

  beforeEach(() => {
    jest.clearAllMocks();
    supabase = buildSupabaseMock();
    service = new ArchivesService(supabase as any, mockActivities as any);
  });

  describe('archiveCase', () => {
    it('closes the case and inserts archive record', async () => {
      supabase._chain.update.mockReturnThis();
      supabase._chain.eq.mockReturnThis();
      // First eq chain returns no error
      supabase._chain.single.mockResolvedValueOnce({ data: null, error: null }) // update case
        .mockResolvedValueOnce({ data: { id: 'archive-001', entity_id: MOCK_CASE.id }, error: null }); // insert archive

      await service.archiveCase({ case_id: MOCK_CASE.id, reason: 'Settled' }, TENANT_A, USER_ADMIN.id);

      expect(supabase._chain.update).toHaveBeenCalledWith(
        expect.objectContaining({ status: 'CLOSED' }),
      );
      expect(mockActivities.log).toHaveBeenCalledWith(
        TENANT_A, USER_ADMIN.id, 'case.archived', 'case', MOCK_CASE.id, MOCK_CASE.id,
        expect.objectContaining({ reason: 'Settled' }),
      );
    });

    it('throws BadRequestException if case update fails', async () => {
      supabase._chain.then.mockImplementation((onFulfilled: any) => {
        return Promise.resolve({ data: null, error: { message: 'update failed' } }).then(onFulfilled);
      });

      await expect(
        service.archiveCase({ case_id: MOCK_CASE.id, reason: 'Settled' }, TENANT_A, USER_ADMIN.id),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('assertNotArchived', () => {
    it('throws ForbiddenException if case is archived', async () => {
      supabase._chain.maybeSingle.mockResolvedValue({ data: { id: 'archive-001' }, error: null });
      await expect(
        service.assertNotArchived(MOCK_CASE.id, TENANT_A),
      ).rejects.toThrow(ForbiddenException);
    });

    it('does not throw if case is not archived', async () => {
      supabase._chain.maybeSingle.mockResolvedValue({ data: null, error: null });
      await expect(service.assertNotArchived(MOCK_CASE.id, TENANT_A)).resolves.toBeUndefined();
    });
  });
});
