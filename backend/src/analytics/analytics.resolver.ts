import { Resolver, Query, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { AnalyticsService } from './analytics.service';
import { DashboardStats } from './analytics.entity';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';

@Resolver()
@UseGuards(GqlAuthGuard)
export class AnalyticsResolver {
  constructor(private analyticsService: AnalyticsService) {}

  @Query(() => DashboardStats)
  dashboardStats(
    @CurrentUser() user: any,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.analyticsService.getDashboardStats(resolvedTenantId);
  }
}
