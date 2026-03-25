import { Test, TestingModule } from '@nestjs/testing';
import { DocumentsResolver } from '../../documents/documents.resolver';
import { DocumentsService } from '../../documents/documents.service';
import { GqlAuthGuard } from '../../common/guards/gql-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { NotArchivedGuard } from '../../common/guards/not-archived.guard';
import { Reflector } from '@nestjs/core';
import { MOCK_DOCUMENT, USER_LAWYER, TENANT_A } from '../mocks/factories';
import { ForbiddenException, BadRequestException } from '@nestjs/common';


const mockDocumentsService = {
  getCaseDocuments: jest.fn(),
  uploadDocument: jest.fn(),
  getSignedUrl: jest.fn(),
};

describe('DocumentsResolver (integration)', () => {
  let resolver: DocumentsResolver;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocumentsResolver,
        { provide: DocumentsService, useValue: mockDocumentsService },
        Reflector,
      ],
    })
      .overrideGuard(GqlAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard).useValue({ canActivate: () => true })
      .overrideGuard(NotArchivedGuard).useValue({ canActivate: () => true })
      .compile();

    resolver = module.get<DocumentsResolver>(DocumentsResolver);
  });

  describe('uploadDocument mutation', () => {
    it('uploads document with correct tenant and user', async () => {
      mockDocumentsService.uploadDocument.mockResolvedValue(MOCK_DOCUMENT);
      const input = { case_id: 'case-0001', name: 'Evidence_A.pdf', storage_path: 'cases/case-0001/evidence/Evidence_A.pdf' };

      const result = await resolver.uploadDocument(input as any, USER_LAWYER);
      expect(mockDocumentsService.uploadDocument).toHaveBeenCalledWith(input, TENANT_A, USER_LAWYER.id);
      expect(result.name).toBe('Evidence_A.pdf');
    });

    it('throws BadRequestException on service error', async () => {
      mockDocumentsService.uploadDocument.mockRejectedValue(new BadRequestException('storage error'));
      await expect(
        resolver.uploadDocument({ case_id: 'c', name: 'f', storage_path: 'p' } as any, USER_LAWYER),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('documentSignedUrl query', () => {
    it('returns signed URL for valid document', async () => {
      mockDocumentsService.getSignedUrl.mockResolvedValue({
        url: 'https://signed.url/file', expires_at: '2024-12-31T00:00:00Z',
      });
      const result = await resolver.documentSignedUrl('doc-0001', USER_LAWYER);
      expect(result.url).toContain('https://');
      expect(mockDocumentsService.getSignedUrl).toHaveBeenCalledWith('doc-0001', TENANT_A);
    });

    it('throws when document belongs to different tenant', async () => {
      mockDocumentsService.getSignedUrl.mockRejectedValue(new BadRequestException('Document not found'));
      await expect(resolver.documentSignedUrl('doc-other-tenant', USER_LAWYER)).rejects.toThrow('Document not found');
    });
  });

  describe('caseDocuments query', () => {
    it('returns documents scoped to case and tenant', async () => {
      mockDocumentsService.getCaseDocuments.mockResolvedValue([MOCK_DOCUMENT]);
      const result = await resolver.caseDocuments('case-0001', USER_LAWYER, 50, 0);
      expect(mockDocumentsService.getCaseDocuments).toHaveBeenCalledWith('case-0001', TENANT_A, 50, 0);
      expect(result).toHaveLength(1);
    });
  });
});
