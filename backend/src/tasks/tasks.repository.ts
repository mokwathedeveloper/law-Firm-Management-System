import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';
import { AssignTaskInput, UpdateTaskStatusInput } from './tasks.dto';

@Injectable()
export class TasksRepository {
  constructor(@Inject(SUPABASE_CLIENT) private supabase: SupabaseClient) {}

  async findByCase(caseId: string, tenantId: string) {
    const { data, error } = await this.supabase
      .from('tasks')
      .select('id, case_id, title, description, feedback, status, priority, type, assignee_id, due_date, created_at')
      .eq('case_id', caseId).eq('tenant_id', tenantId)
      .order('created_at', { ascending: false });
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async findAll(tenantId: string, limit: number = 50, offset: number = 0) {
    const { data, error } = await this.supabase
      .from('tasks')
      .select('id, case_id, title, description, feedback, status, priority, type, assignee_id, due_date, created_at')
      .eq('tenant_id', tenantId)
      .order('due_date', { ascending: true })
      .range(offset, offset + limit - 1);
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async create(input: AssignTaskInput, tenantId: string) {
    const { data, error } = await this.supabase
      .from('tasks').insert({ ...input, tenant_id: tenantId })
      .select().single();
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async updateStatus(input: UpdateTaskStatusInput, tenantId: string) {
    const { data, error } = await this.supabase
      .from('tasks').update({ status: input.status })
      .eq('id', input.id).eq('tenant_id', tenantId)
      .select().single();
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async updateFeedback(id: string, feedback: string, tenantId: string) {
    const { data, error } = await this.supabase
      .from('tasks').update({ feedback })
      .eq('id', id).eq('tenant_id', tenantId)
      .select().single();
    if (error) throw new BadRequestException(error.message);
    return data;
  }
}
