import { Resolver, Query, Mutation, Args, ResolveField, Parent } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequirePermission } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { UsersService } from './users.service';
import { UserEntity } from './user.entity';
import { UpdateProfileInput, UpdateUserRoleInput, CreateUserInput } from './users.dto';
import { PERMISSIONS, Role } from '../common/roles';

@Resolver(() => UserEntity)
@UseGuards(GqlAuthGuard, RolesGuard)
export class UsersResolver {
  constructor(private users: UsersService) {}

  @ResolveField(() => [String])
  permissions(@Parent() user: UserEntity): string[] {
    const role = user.role as Role;
    return Object.entries(PERMISSIONS)
      .filter(([_, roles]) => (roles as readonly string[]).includes(role))
      .map(([permission]) => permission);
  }

  /** Any authenticated user can fetch their own profile */
  @Query(() => UserEntity)
  @RequirePermission('profile:read_own')
  me(@CurrentUser() user: any): Promise<UserEntity> {
    return this.users.getProfile(user.id, user.tenant_id);
  }

  /** admin + lawyer can list all team members */
  @Query(() => [UserEntity])
  @RequirePermission('profile:read_all')
  teamMembers(
    @CurrentUser() user: any,
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ): Promise<UserEntity[]> {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.users.getTeamMembers(resolvedTenantId, limit, offset);
  }

  /** Only admin can create new staff members */
  @Mutation(() => UserEntity)
  @RequirePermission('team:manage')
  createUser(
    @CurrentUser() user: any,
    @Args('input') input: CreateUserInput,
  ): Promise<UserEntity> {
    const { password_reset_required, ...rest } = input;
    return this.users.createUser(rest, user.tenant_id, password_reset_required ?? false);
  }

  /** Any user can update their own name / avatar */
  @Mutation(() => UserEntity)
  @RequirePermission('profile:update_own')
  updateProfile(
    @CurrentUser() user: any,
    @Args('input') input: UpdateProfileInput,
  ): Promise<UserEntity> {
    return this.users.updateOwnProfile(user.id, user.tenant_id, input);
  }

  /** Any user can change their own password */
  @Mutation(() => UserEntity)
  @RequirePermission('profile:update_own')
  changePassword(
    @CurrentUser() user: any,
    @Args('newPassword') newPassword: string,
  ): Promise<UserEntity> {
    return this.users.changePassword(user.id, user.tenant_id, newPassword);
  }

  /** Only admin can change another user's role */
  @Mutation(() => UserEntity)
  @RequirePermission('profile:manage')
  updateUserRole(
    @CurrentUser() user: any,
    @Args('input') input: UpdateUserRoleInput,
  ): Promise<UserEntity> {
    return this.users.updateUserRole(user.tenant_id, input);
  }

  /** Any user can delete their own account (Apple App Store Requirement) */
  @Mutation(() => Boolean)
  @RequirePermission('profile:update_own')
  deleteAccount(@CurrentUser() user: any): Promise<boolean> {
    return this.users.deleteAccount(user.id, user.tenant_id);
  }
}
