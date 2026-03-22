import { Injectable, Inject } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';

@Injectable()
export class AnalyticsService {
  constructor(@Inject(SUPABASE_CLIENT) private supabase: SupabaseClient) {}

  async getDashboardStats(tenantId: string | undefined) {
    const applyTenant = (q: any) => tenantId ? q.eq('tenant_id', tenantId) : q;

    const [cases, tasks, hearings, clients, documents, statusCounts] = await Promise.all([
      applyTenant(this.supabase.from('cases').select('id', { count: 'exact' })).neq('status', 'CLOSED'),
      applyTenant(this.supabase.from('tasks').select('id', { count: 'exact' })).neq('status', 'COMPLETED'),
      applyTenant(this.supabase.from('hearings').select('id', { count: 'exact' })).gte('scheduled_at', new Date().toISOString()),
      applyTenant(this.supabase.from('clients').select('id', { count: 'exact' })),
      applyTenant(this.supabase.from('documents').select('id', { count: 'exact' })),
      this.supabase.rpc('get_case_status_counts', { t_id: tenantId ?? null }),
    ]);

    return {
      activeCases: cases.count ?? 0,
      pendingTasks: tasks.count ?? 0,
      upcomingHearings: hearings.count ?? 0,
      totalClients: clients.count ?? 0,
      documentsUploaded: documents.count ?? 0,
      statusBreakdown: statusCounts.data ?? [],
    };
  }
}
