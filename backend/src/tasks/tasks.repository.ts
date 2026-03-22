import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';
import { AssignTaskInput, UpdateTaskStatusInput } from './tasks.dto';

const TASK_COLUMNS = 'id, tenant_id, case_id, title, description, feedback, status, priority, type, assignee_id, due_date, created_at';

@Injectable()
export class TasksRepository {
  constructor(@Inject(SUPABASE_CLIENT) private supabase: SupabaseClient) {}

  async findByCase(caseId: string, tenantId: string | undefined) {
    const query = this.supabase
      .from('tasks')
      .select(TASK_COLUMNS)
      .eq('case_id', caseId)
      .order('created_at', { ascending: false });
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query;
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async findAll(tenantId: string | undefined, limit = 50, offset = 0) {
    const query = this.supabase
      .from('tasks')
      .select(TASK_COLUMNS)
      .order('due_date', { ascending: true })
      .range(offset, offset + limit - 1);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query;
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async create(input: AssignTaskInput, tenantId: string) {
    const { data, error } = await this.supabase
      .from('tasks').insert({ ...input, tenant_id: tenantId })
      .select(TASK_COLUMNS).single();
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async updateStatus(input: UpdateTaskStatusInput, tenantId: string | undefined) {
    const query = this.supabase
      .from('tasks').update({ status: input.status })
      .eq('id', input.id);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query.select(TASK_COLUMNS).single();
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async updateFeedback(id: string, feedback: string, tenantId: string | undefined) {
    const query = this.supabase
      .from('tasks').update({ feedback })
      .eq('id', id);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query.select(TASK_COLUMNS).single();
    if (error) throw new BadRequestException(error.message);
    return data;
  }
}
