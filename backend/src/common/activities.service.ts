import { Injectable, Inject } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';

@Injectable()
export class ActivitiesService {
  constructor(@Inject(SUPABASE_CLIENT) private supabase: SupabaseClient) {}

  async log(
    tenantId: string,
    userId: string,
    action: string,
    entityType: string,
    entityId: string,
    caseId?: string,
    metadata?: Record<string, unknown>,
  ) {
    await this.supabase.from('activities').insert({
      tenant_id: tenantId,
      user_id: userId,
      action,
      entity_type: entityType,
      entity_id: entityId,
      case_id: caseId ?? null,
      metadata: metadata ?? null,
    });
  }

  async getForCase(caseId: string, tenantId: string | undefined) {
    const query = this.supabase
      .from('activities')
      .select('id, action, entity_type, entity_id, created_at, user_id, case_id, users(full_name, avatar_url)')
      .eq('case_id', caseId)
      .order('created_at', { ascending: false })
      .limit(50);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  async getRecent(tenantId: string | undefined, limit = 10) {
    const query = this.supabase
      .from('activities')
      .select('id, action, entity_type, entity_id, created_at, user_id, case_id, users(full_name, avatar_url)')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  }
}
