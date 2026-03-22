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
  upcomingHearings(@CurrentUser() user: User) {
    return this.hearingsService.getUpcoming(user.tenant_id);
  }

  @Query(() => [Hearing])
  @RequirePermission('hearing:read')
  caseHearings(@Args('caseId') caseId: string, @CurrentUser() user: User) {
    return this.hearingsService.getCaseHearings(caseId, user.tenant_id);
  }

  @Mutation(() => Hearing)
  @RequirePermission('hearing:create')
  @UseGuards(NotArchivedGuard)
  async scheduleHearing(@Args('input') input: ScheduleHearingInput, @CurrentUser() user: User) {
    try {
      return await this.hearingsService.scheduleHearing(input, user.tenant_id, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to schedule hearing');
    }
  }
}
