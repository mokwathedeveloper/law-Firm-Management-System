import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards, BadRequestException } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task } from './task.entity';
import { AssignTaskInput, UpdateTaskStatusInput, UpdateTaskFeedbackInput } from './tasks.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { NotArchivedGuard } from '../common/guards/not-archived.guard';
import { RequirePermission } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.type';

@Resolver(() => Task)
@UseGuards(GqlAuthGuard, RolesGuard)
export class TasksResolver {
  constructor(private tasksService: TasksService) {}

  @Query(() => [Task])
  @RequirePermission('task:read')
  tasks(
    @CurrentUser() user: User,
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.tasksService.getTasks(resolvedTenantId, limit, offset);
  }

  @Query(() => [Task])
  @RequirePermission('task:read')
  caseTasks(
    @Args('caseId') caseId: string, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.tasksService.getCaseTasks(caseId, resolvedTenantId);
  }

  @Mutation(() => Task)
  @RequirePermission('task:create')
  @UseGuards(NotArchivedGuard)
  async assignTask(
    @Args('input') input: AssignTaskInput, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    if (!resolvedTenantId) throw new BadRequestException('super_admin must provide a tenantId context to assign tasks');
    try {
      return await this.tasksService.assignTask(input, resolvedTenantId, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to assign task');
    }
  }

  @Mutation(() => Task)
  @RequirePermission('task:update_status')
  async updateTaskStatus(
    @Args('input') input: UpdateTaskStatusInput, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    try {
      return await this.tasksService.updateTaskStatus(input, resolvedTenantId, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to update task');
    }
  }

  @Mutation(() => Task)
  @RequirePermission('task:feedback')
  async updateTaskFeedback(
    @Args('input') input: UpdateTaskFeedbackInput, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    try {
      return await this.tasksService.updateTaskFeedback(input, resolvedTenantId, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to add feedback');
    }
  }
}
