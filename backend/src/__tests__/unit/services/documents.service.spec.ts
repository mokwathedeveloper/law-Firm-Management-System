import { DocumentsService } from '../../../documents/documents.service';
import { buildSupabaseMock, MOCK_DOCUMENT, TENANT_A, USER_LAWYER } from '../../mocks/factories';
import { BadRequestException } from '@nestjs/common';

const mockActivities = { log: jest.fn() };

describe('DocumentsService', () => {
  let service: DocumentsService;
  let supabase: ReturnType<typeof buildSupabaseMock>;

  beforeEach(() => {
    jest.clearAllMocks();
    supabase = buildSupabaseMock();
    service = new DocumentsService(supabase as any, mockActivities as any);
  });

  describe('uploadDocument', () => {
    it('inserts document record and logs activity', async () => {
      supabase._chain.single.mockResolvedValue({ data: MOCK_DOCUMENT, error: null });
      const input = { case_id: 'case-0001', name: 'Evidence_A.pdf', storage_path: 'case-0001/evidence/Evidence_A.pdf' };

      const result = await service.uploadDocument(input as any, TENANT_A, USER_LAWYER.id);

      expect(supabase.from).toHaveBeenCalledWith('documents');
      expect(supabase._chain.insert).toHaveBeenCalledWith(
        expect.objectContaining({ tenant_id: TENANT_A, uploaded_by: USER_LAWYER.id }),
      );
      expect(mockActivities.log).toHaveBeenCalledWith(
        TENANT_A, USER_LAWYER.id, 'document.uploaded', 'document',
        MOCK_DOCUMENT.id, input.case_id, { name: input.name },
      );
      expect(result.id).toBe(MOCK_DOCUMENT.id);
    });

    it('throws BadRequestException on DB error', async () => {
      supabase._chain.single.mockResolvedValue({ data: null, error: { message: 'insert failed' } });
      await expect(
        service.uploadDocument({ case_id: 'c', name: 'f', storage_path: 'c/p' } as any, TENANT_A, USER_LAWYER.id),
      ).rejects.toThrow(BadRequestException);
      expect(mockActivities.log).not.toHaveBeenCalled();
    });
  });

  describe('getSignedUrl', () => {
    it('returns signed URL for valid tenant-scoped document', async () => {
      supabase._chain.single.mockResolvedValue({ data: { storage_path: MOCK_DOCUMENT.storage_path }, error: null });

      const result = await service.getSignedUrl(MOCK_DOCUMENT.id, TENANT_A);

      expect(supabase.storage.from).toHaveBeenCalledWith('case-documents');
      expect(result.url).toBe('https://signed.url/file');
      expect(result.expires_at).toBeDefined();
    });

    it('throws when document not found for tenant', async () => {
      supabase._chain.single.mockResolvedValue({ data: null, error: { message: 'not found' } });
      await expect(service.getSignedUrl('bad-doc-id', TENANT_A)).rejects.toThrow('Document not found');
    });

    it('throws when storage signed URL generation fails', async () => {
      supabase._chain.single.mockResolvedValue({ data: { storage_path: 'some/path' }, error: null });
      supabase.storage.from.mockReturnValue({
        createSignedUrl: jest.fn().mockResolvedValue({ data: null, error: { message: 'storage error' } }),
      });
      await expect(service.getSignedUrl(MOCK_DOCUMENT.id, TENANT_A)).rejects.toThrow(BadRequestException);
    });
  });

  describe('getCaseDocuments', () => {
    it('queries documents scoped to case and tenant', async () => {
      supabase._chain.then.mockImplementation((onFulfilled: any) => {
        return Promise.resolve({ data: [MOCK_DOCUMENT], error: null }).then(onFulfilled);
      });
      const result = await service.getCaseDocuments('case-0001', TENANT_A);

      expect(supabase._chain.eq).toHaveBeenCalledWith('case_id', 'case-0001');
      expect(supabase._chain.eq).toHaveBeenCalledWith('tenant_id', TENANT_A);
      expect(result).toHaveLength(1);
    });
  });
});
