import { Resolver, Query, Args, ResolveField, Parent } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { ActivitiesService } from './activities.service';
import { Activity } from './activity.entity';
import { GqlAuthGuard } from './guards/gql-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { CurrentUser } from './decorators/current-user.decorator';
import { User } from '../users/user.type';
import { UserEntity } from '../users/user.entity';
import { UsersService } from '../users/users.service';

@Resolver(() => Activity)
@UseGuards(GqlAuthGuard, RolesGuard)
export class ActivitiesResolver {
  constructor(
    private activitiesService: ActivitiesService,
    private usersService: UsersService,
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

  @ResolveField(() => UserEntity, { nullable: true })
  async users(@Parent() activity: Activity) {
    if (!activity.user_id) return null;
    try {
      return await this.usersService.getProfile(activity.user_id, activity.tenant_id);
    } catch (error) {
      console.error('Failed to resolve activity user:', error);
      return null;
    }
  }
}
