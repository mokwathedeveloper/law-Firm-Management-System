import { Test, TestingModule } from '@nestjs/testing';
import { CasesResolver } from '../../../cases/cases.resolver';
import { CasesService } from '../../../cases/cases.service';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { GqlAuthGuard } from '../../../common/guards/gql-auth.guard';
import { Reflector } from '@nestjs/core';
import { MOCK_CASE, USER_LAWYER, USER_PARALEGAL, TENANT_A } from '../../mocks/factories';
import { ForbiddenException } from '@nestjs/common';

const mockCasesService = {
  getCases: jest.fn(),
  getCase: jest.fn(),
  createCase: jest.fn(),
  updateCaseStatus: jest.fn(),
};

describe('CasesResolver (integration)', () => {
  let resolver: CasesResolver;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CasesResolver,
        { provide: CasesService, useValue: mockCasesService },
        Reflector,
      ],
    })
      .overrideGuard(GqlAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard).useValue({ canActivate: () => true })
      .compile();

    resolver = module.get<CasesResolver>(CasesResolver);
  });

  describe('cases query', () => {
    it('returns cases for authenticated user tenant', async () => {
      mockCasesService.getCases.mockResolvedValue([MOCK_CASE]);
      const result = await resolver.cases(USER_LAWYER);
      expect(mockCasesService.getCases).toHaveBeenCalledWith(TENANT_A);
      expect(result).toHaveLength(1);
    });
  });

  describe('createCase mutation', () => {
    it('creates case with tenant and user context', async () => {
      mockCasesService.createCase.mockResolvedValue(MOCK_CASE);
      const input = { title: 'Smith vs State', case_number: 'CASE-001', priority: 'high' as any };
      const result = await resolver.createCase(input, USER_LAWYER);

      expect(mockCasesService.createCase).toHaveBeenCalledWith(input, TENANT_A, USER_LAWYER.id);
      expect(result.id).toBe(MOCK_CASE.id);
    });
  });

  describe('updateCaseStatus mutation', () => {
    it('updates status correctly', async () => {
      const updated = { ...MOCK_CASE, status: 'filing' as any };
      mockCasesService.updateCaseStatus.mockResolvedValue(updated);

      const result = await resolver.updateCaseStatus(
        { id: MOCK_CASE.id, status: 'filing' as any }, USER_LAWYER,
      );
      expect(result.status).toBe('filing');
    });
  });
});
