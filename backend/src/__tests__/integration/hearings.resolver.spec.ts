import { Test, TestingModule } from '@nestjs/testing';
import { HearingsResolver } from '../../hearings/hearings.resolver';
import { HearingsService } from '../../hearings/hearings.service';
import { GqlAuthGuard } from '../../common/guards/gql-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { NotArchivedGuard } from '../../common/guards/not-archived.guard';
import { Reflector } from '@nestjs/core';
import { MOCK_HEARING, USER_LAWYER, USER_PARALEGAL, TENANT_A } from '../mocks/factories';
import { ForbiddenException, BadRequestException } from '@nestjs/common';


const mockHearingsService = {
  getUpcoming: jest.fn(),
  scheduleHearing: jest.fn(),
};

describe('HearingsResolver (integration)', () => {
  let resolver: HearingsResolver;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HearingsResolver,
        { provide: HearingsService, useValue: mockHearingsService },
        Reflector,
      ],
    })
      .overrideGuard(GqlAuthGuard).useValue({ canActivate: () => true })
      .overrideGuard(RolesGuard).useValue({ canActivate: () => true })
      .overrideGuard(NotArchivedGuard).useValue({ canActivate: () => true })
      .compile();

    resolver = module.get<HearingsResolver>(HearingsResolver);
  });

  describe('upcomingHearings query', () => {
    it('returns hearings scoped to tenant', async () => {
      mockHearingsService.getUpcoming.mockResolvedValue([MOCK_HEARING]);
      const result = await resolver.upcomingHearings(USER_LAWYER, 50, 0);
      expect(mockHearingsService.getUpcoming).toHaveBeenCalledWith(TENANT_A, 50, 0);
      expect(result).toHaveLength(1);
      expect((result[0] as any).tenant_id).toBe(TENANT_A);
    });

    it('returns empty array when no upcoming hearings', async () => {
      mockHearingsService.getUpcoming.mockResolvedValue([]);
      const result = await resolver.upcomingHearings(USER_LAWYER, 50, 0);
      expect(result).toEqual([]);
    });
  });

  describe('scheduleHearing mutation', () => {
    const input = {
      case_id: 'case-0001',
      title: 'Mention Hearing',
      scheduled_at: '2025-06-15T09:00:00Z',
      court: 'High Court Nairobi',
    };

    it('schedules hearing with correct tenant and user', async () => {
      mockHearingsService.scheduleHearing.mockResolvedValue(MOCK_HEARING);
      const result = await resolver.scheduleHearing(input as any, USER_LAWYER);
      expect(mockHearingsService.scheduleHearing).toHaveBeenCalledWith(input, TENANT_A, USER_LAWYER.id);
      expect(result.id).toBe(MOCK_HEARING.id);
    });

    it('throws BadRequestException on service failure', async () => {
      mockHearingsService.scheduleHearing.mockRejectedValue(new BadRequestException('invalid date'));
      await expect(resolver.scheduleHearing(input as any, USER_LAWYER)).rejects.toThrow(BadRequestException);
    });
  });
});
