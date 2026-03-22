import { Injectable } from '@nestjs/common';
import { TasksRepository } from './tasks.repository';
import { ActivitiesService } from '../common/activities.service';
import { AssignTaskInput, UpdateTaskStatusInput, UpdateTaskFeedbackInput } from './tasks.dto';

@Injectable()
export class TasksService {
  constructor(
    private repo: TasksRepository,
    private activities: ActivitiesService,
  ) {}

  getTasks(tenantId: string | undefined, limit = 50, offset = 0) { 
    return this.repo.findAll(tenantId, limit, offset); 
  }
  getCaseTasks(caseId: string, tenantId: string | undefined) { return this.repo.findByCase(caseId, tenantId); }

  async assignTask(input: AssignTaskInput, tenantId: string, userId: string) {
    const task = await this.repo.create(input, tenantId);
    await this.activities.log(tenantId, userId, 'task.created', 'task', task.id, input.case_id, { title: task.title });
    return task;
  }

  async updateTaskStatus(input: UpdateTaskStatusInput, tenantId: string | undefined, userId: string) {
    const task = await this.repo.updateStatus(input, tenantId);
    await this.activities.log(task.tenant_id, userId, 'task.status_changed', 'task', task.id, task.case_id, { status: input.status });
    return task;
  }

  async updateTaskFeedback(input: UpdateTaskFeedbackInput, tenantId: string | undefined, userId: string) {
    const task = await this.repo.updateFeedback(input.id, input.feedback, tenantId);
    await this.activities.log(task.tenant_id, userId, 'task.feedback_added', 'task', task.id, task.case_id, { feedback: input.feedback });
    return task;
  }
}
