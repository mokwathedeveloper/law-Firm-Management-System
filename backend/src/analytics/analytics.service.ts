import { Injectable, Inject } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';

@Injectable()
export class AnalyticsService {
  constructor(@Inject(SUPABASE_CLIENT) private supabase: SupabaseClient) {}

  async getDashboardStats(tenantId: string) {
    const [cases, tasks, hearings, clients, documents, statusCounts] = await Promise.all([
      this.supabase.from('cases').select('id', { count: 'exact' }).eq('tenant_id', tenantId).neq('status', 'CLOSED'),
      this.supabase.from('tasks').select('id', { count: 'exact' }).eq('tenant_id', tenantId).neq('status', 'COMPLETED'),
      this.supabase.from('hearings').select('id', { count: 'exact' }).eq('tenant_id', tenantId).gte('scheduled_at', new Date().toISOString()),
      this.supabase.from('clients').select('id', { count: 'exact' }).eq('tenant_id', tenantId),
      this.supabase.from('documents').select('id', { count: 'exact' }).eq('tenant_id', tenantId),
      this.supabase.rpc('get_case_status_counts', { t_id: tenantId }),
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
