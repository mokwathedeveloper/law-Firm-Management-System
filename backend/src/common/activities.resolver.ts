import { Resolver, Query, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { Activity } from './activity.entity';
import { GqlAuthGuard } from './guards/gql-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { RequirePermission } from './decorators/roles.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { User } from '../users/user.type';

@Resolver(() => Activity)
@UseGuards(GqlAuthGuard, RolesGuard)
export class ActivitiesResolver {
  constructor(
    private activitiesService: ActivitiesService,
  ) {}

  @Query(() => [Activity])
  @RequirePermission('audit:read')
  caseActivities(
    @Args('caseId') caseId: string, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.activitiesService.getForCase(caseId, resolvedTenantId);
  }

  @Query(() => [Activity])
  @RequirePermission('audit:read')
  recentActivities(
    @CurrentUser() user: User,
    @Args('limit', { defaultValue: 10, nullable: true }) limit: number, 
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.activitiesService.getRecent(resolvedTenantId, limit);
  }
}
