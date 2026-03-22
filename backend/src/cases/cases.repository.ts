import { Injectable, Inject } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';
import { CreateCaseInput, UpdateCaseStatusInput } from './cases.dto';

@Injectable()
export class CasesRepository {
  constructor(@Inject(SUPABASE_CLIENT) private supabase: SupabaseClient) {}

  async findAll(tenantId: string, limit = 50, offset = 0) {
    const { data, error } = await this.supabase
      .from('cases')
      .select('id, case_number, title, status, priority, court, client_id, assigned_lawyer_id, opened_at, closed_at, created_at')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    if (error) throw new Error(error.message);
    return data;
  }

  async findById(id: string, tenantId: string) {
    const { data, error } = await this.supabase
      .from('cases')
      .select('id, case_number, title, status, priority, court, client_id, assigned_lawyer_id, opened_at, closed_at, created_at')
      .eq('id', id)
      .eq('tenant_id', tenantId)
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async create(input: CreateCaseInput, tenantId: string) {
    const { data, error } = await this.supabase
      .from('cases')
      .insert({ ...input, tenant_id: tenantId })
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async updateStatus(input: UpdateCaseStatusInput, tenantId: string) {
    const { data, error } = await this.supabase
      .from('cases')
      .update({ status: input.status, ...(input.status === 'CLOSED' ? { closed_at: new Date().toISOString() } : {}) })
      .eq('id', input.id)
      .eq('tenant_id', tenantId)
      .select()
      .single();
    if (error) throw new Error(error.message);
    return data;
  }
}
