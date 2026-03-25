import { ActivitiesService } from '../../../common/activities.service';
import { buildSupabaseMock, TENANT_A, USER_LAWYER } from '../../mocks/factories';

describe('ActivitiesService', () => {
  let service: ActivitiesService;
  let supabase: ReturnType<typeof buildSupabaseMock>;

  beforeEach(() => {
    supabase = buildSupabaseMock();
    service = new ActivitiesService(supabase as any);
  });

  describe('log', () => {
    it('inserts activity with all required fields', async () => {
      supabase._chain.insert.mockReturnThis();
      await service.log(TENANT_A, USER_LAWYER.id, 'case.created', 'case', 'case-001', 'case-001', { title: 'Test' });

      expect(supabase.from).toHaveBeenCalledWith('activities');
      expect(supabase._chain.insert).toHaveBeenCalledWith(
        expect.objectContaining({
          tenant_id: TENANT_A,
          user_id: USER_LAWYER.id,
          action: 'case.created',
          entity_type: 'case',
          entity_id: 'case-001',
          case_id: 'case-001',
          metadata: { title: 'Test' },
        }),
      );
    });

    it('sets case_id to null when not provided', async () => {
      supabase._chain.insert.mockReturnThis();
      await service.log(TENANT_A, USER_LAWYER.id, 'client.created', 'client', 'client-001');
      expect(supabase._chain.insert).toHaveBeenCalledWith(
        expect.objectContaining({ case_id: null }),
      );
    });
  });

  describe('getForCase', () => {
    it('queries activities scoped to case and tenant', async () => {
      supabase._chain.then.mockImplementation((onFulfilled: any) => {
        return Promise.resolve({ data: [], error: null }).then(onFulfilled);
      });
      await service.getForCase('case-001', TENANT_A);

      expect(supabase._chain.eq).toHaveBeenCalledWith('case_id', 'case-001');
      expect(supabase._chain.eq).toHaveBeenCalledWith('tenant_id', TENANT_A);
    });

    it('throws when supabase returns error', async () => {
      supabase._chain.then.mockImplementation((onFulfilled: any) => {
        return Promise.resolve({ data: null, error: { message: 'DB error' } }).then(onFulfilled);
      });
      await expect(service.getForCase('case-001', TENANT_A)).rejects.toMatchObject({ message: 'DB error' });
    });
  });
});
