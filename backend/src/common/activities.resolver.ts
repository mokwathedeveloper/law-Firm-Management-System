import { Resolver, Query, Args } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { Activity } from './activity.entity';
import { GqlAuthGuard } from './guards/gql-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { User } from '../users/user.type';

@Resolver(() => Activity)
@UseGuards(GqlAuthGuard, RolesGuard)
export class ActivitiesResolver {
  constructor(
    private activitiesService: ActivitiesService,
  ) {}

  @Query(() => [Activity])
  @Roles('admin', 'lawyer', 'paralegal')
  caseActivities(@Args('caseId') caseId: string, @CurrentUser() user: User) {
    return this.activitiesService.getForCase(caseId, user.tenant_id);
  }

  @Query(() => [Activity])
  @Roles('admin', 'lawyer', 'paralegal')
  recentActivities(@Args('limit', { defaultValue: 10 }) limit: number, @CurrentUser() user: User) {
    return this.activitiesService.getRecent(user.tenant_id, limit);
  }
}
