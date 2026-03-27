import { Injectable, Inject } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';
import { CreateCaseInput, UpdateCaseStatusInput } from './cases.dto';

const CASE_COLUMNS = 'id, tenant_id, case_number, title, status, priority, court, client_id, assigned_lawyer_id, opened_at, closed_at, created_at';

@Injectable()
export class CasesRepository {
  constructor(@Inject(SUPABASE_CLIENT) private supabase: SupabaseClient) {}

  /**
   * Finds cases with pagination and total count
   */
  async findAll(tenantId: string | undefined, limit = 50, offset = 0) {
    const query = this.supabase
      .from('cases')
      .select(CASE_COLUMNS, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    
    if (tenantId) query.eq('tenant_id', tenantId);
    
    const { data, error, count } = await query;
    if (error) throw new Error(error.message);
    
    return {
      items: data || [],
      totalCount: count || 0,
    };
  }

  async findById(id: string, tenantId: string | undefined) {
    const query = this.supabase
      .from('cases')
      .select(CASE_COLUMNS)
      .eq('id', id);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query.single();
    if (error) throw new Error(error.message);
    return data;
  }

  async create(input: CreateCaseInput, tenantId: string) {
    const { data, error } = await this.supabase
      .from('cases')
      .insert({ ...input, tenant_id: tenantId })
      .select(CASE_COLUMNS)
      .single();
    if (error) throw new Error(error.message);
    return data;
  }

  async updateStatus(input: UpdateCaseStatusInput, tenantId: string | undefined) {
    const query = this.supabase
      .from('cases')
      .update({ 
        status: input.status, 
        ...(input.status === 'CLOSED' ? { closed_at: new Date().toISOString() } : {}) 
      })
      .eq('id', input.id);
    
    if (tenantId) query.eq('tenant_id', tenantId);
    
    const { data, error } = await query.select(CASE_COLUMNS).single();
    if (error) throw new Error(error.message);
    return data;
  }
}
