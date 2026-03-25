import { Test, TestingModule } from '@nestjs/testing';
import { ArchivesResolver } from '../../archives/archives.resolver';
import { ArchivesService } from '../../archives/archives.service';
import { CasesService } from '../../cases/cases.service';
import { GqlAuthGuard } from '../../common/guards/gql-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Reflector } from '@nestjs/core';
import { USER_ADMIN, USER_PARALEGAL, TENANT_A, MOCK_CASE } from '../mocks/factories';
import { ForbiddenException } from '@nestjs/common';

const mockArchivesService = {
  getArchivedCases: jest.fn(),
  archiveCase: jest.fn(),
};

const MOCK_ARCHIVE = {
  id: 'archive-001',
  tenant_id: TENANT_A,
  entity_type: 'case',
  entity_id: MOCK_CASE.id,
  archived_by: USER_ADMIN.id,
  reason: 'Settled out of court',
  created_at: '2024-06-01T00:00:00Z',
};

describe('ArchivesResolver (integration)', () => {
  let resolver: ArchivesResolver;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ArchivesResolver,
        { provide: ArchivesService, useValue: mockArchivesService },
        { provide: CasesService, useValue: { getCases: jest.fn() } },
        Reflector,
      ],
    })
      .overrideGuard(GqlAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard).useValue({ canActivate: () => true })
      .compile();

    resolver = module.get<ArchivesResolver>(ArchivesResolver);
  });

  describe('archiveCase mutation', () => {
    it('archives case and returns archive record', async () => {
      mockArchivesService.archiveCase.mockResolvedValue(MOCK_ARCHIVE);
      const result = await resolver.archiveCase(
        { case_id: MOCK_CASE.id, reason: 'Settled' }, USER_ADMIN,
      );
      expect(mockArchivesService.archiveCase).toHaveBeenCalledWith(
        { case_id: MOCK_CASE.id, reason: 'Settled' }, TENANT_A, USER_ADMIN.id,
      );
      expect(result.entity_id).toBe(MOCK_CASE.id);
    });
  });

  describe('archivedCases query', () => {
    it('returns archived cases for tenant', async () => {
      mockArchivesService.getArchivedCases.mockResolvedValue([MOCK_ARCHIVE]);
      const result = await resolver.archivedCases(USER_ADMIN, 50, 0);
      expect(mockArchivesService.getArchivedCases).toHaveBeenCalledWith(TENANT_A, 50, 0);
      expect(result).toHaveLength(1);
    });
  });
});
