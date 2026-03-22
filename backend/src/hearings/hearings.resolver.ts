import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards, BadRequestException } from '@nestjs/common';
import { HearingsService } from './hearings.service';
import { Hearing } from './hearing.entity';
import { ScheduleHearingInput } from './hearings.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { NotArchivedGuard } from '../common/guards/not-archived.guard';
import { RequirePermission } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.type';

@Resolver(() => Hearing)
@UseGuards(GqlAuthGuard, RolesGuard)
export class HearingsResolver {
  constructor(private hearingsService: HearingsService) {}

  @Query(() => [Hearing])
  @RequirePermission('hearing:read')
  upcomingHearings(
    @CurrentUser() user: User,
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.hearingsService.getUpcoming(resolvedTenantId, limit, offset);
  }

  @Query(() => [Hearing])
  @RequirePermission('hearing:read')
  caseHearings(
    @Args('caseId') caseId: string, 
    @CurrentUser() user: User,
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.hearingsService.getCaseHearings(caseId, resolvedTenantId, limit, offset);
  }

  @Mutation(() => Hearing)
  @RequirePermission('hearing:create')
  @UseGuards(NotArchivedGuard)
  async scheduleHearing(
    @Args('input') input: ScheduleHearingInput, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    if (!resolvedTenantId) throw new BadRequestException('super_admin must provide a tenantId context to schedule hearings');
    try {
      return await this.hearingsService.scheduleHearing(input, resolvedTenantId, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to schedule hearing');
    }
  }
}
