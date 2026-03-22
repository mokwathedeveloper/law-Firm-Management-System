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
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @CurrentUser() user: User
  ) {
    return this.tasksService.getTasks(user.tenant_id, limit, offset);
  }

  @Query(() => [Task])
  @RequirePermission('task:read')
  caseTasks(@Args('caseId') caseId: string, @CurrentUser() user: User) {
    return this.tasksService.getCaseTasks(caseId, user.tenant_id);
  }

  @Mutation(() => Task)
  @RequirePermission('task:create')
  @UseGuards(NotArchivedGuard)
  async assignTask(@Args('input') input: AssignTaskInput, @CurrentUser() user: User) {
    try {
      return await this.tasksService.assignTask(input, user.tenant_id, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to assign task');
    }
  }

  @Mutation(() => Task)
  @RequirePermission('task:update_status')
  async updateTaskStatus(@Args('input') input: UpdateTaskStatusInput, @CurrentUser() user: User) {
    try {
      // Note: We might want NotArchivedGuard here too, but we need to fetch the task first 
      // to find its case_id. For now, let's assume the mutation args don't have caseId.
      // If we want to be strict, we'd need to look up the task's case in the guard.
      return await this.tasksService.updateTaskStatus(input, user.tenant_id, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to update task');
    }
  }

  @Mutation(() => Task)
  @RequirePermission('task:feedback')
  async updateTaskFeedback(@Args('input') input: UpdateTaskFeedbackInput, @CurrentUser() user: User) {
    try {
      return await this.tasksService.updateTaskFeedback(input, user.tenant_id, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to add feedback');
    }
  }
}
