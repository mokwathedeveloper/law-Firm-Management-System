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

  async getForCase(caseId: string, tenantId: string) {
    const { data, error } = await this.supabase
      .from('activities')
      .select('id, action, entity_type, entity_id, created_at, user_id, case_id, users(full_name, avatar_url)')
      .eq('case_id', caseId)
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return data;
  }

  async getRecent(tenantId: string, limit = 10) {
    const { data, error } = await this.supabase
      .from('activities')
      .select('id, action, entity_type, entity_id, created_at, user_id, case_id, users(full_name, avatar_url)')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: false })
      .limit(limit);
    if (error) throw error;
    return data;
  }
}
