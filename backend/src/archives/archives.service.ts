import { Injectable, Inject, BadRequestException, ForbiddenException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';
import { ActivitiesService } from '../common/activities.service';
import { ArchiveCaseInput } from './archives.dto';

@Injectable()
export class ArchivesService {
  constructor(
    @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
    private activities: ActivitiesService,
  ) {}

  async archiveCase(input: ArchiveCaseInput, tenantId: string, userId: string) {
    // Set case status to closed (read-only enforcement via status check)
    const { error: caseError } = await this.supabase
      .from('cases')
      .update({ status: 'CLOSED', closed_at: new Date().toISOString() })
      .eq('id', input.case_id)
      .eq('tenant_id', tenantId);
    if (caseError) throw new BadRequestException(caseError.message);

    const { data, error } = await this.supabase
      .from('archives')
      .insert({ 
        entity_type: 'case', 
        entity_id: input.case_id, 
        case_id: input.case_id, // New direct relationship
        tenant_id: tenantId, 
        archived_by: userId, 
        reason: input.reason ?? null 
      })
      .select().single();
    if (error) throw new BadRequestException(error.message);

    await this.activities.log(tenantId, userId, 'case.archived', 'case', input.case_id, input.case_id, { reason: input.reason });
    return data;
  }

  async getArchivedCases(tenantId: string | undefined, limit = 50, offset = 0) {
    const query = this.supabase
      .from('archives')
      .select('id, entity_type, entity_id, case_id, archived_by, reason, created_at, case:cases(id, case_number, title, status, priority, opened_at)')
      .eq('entity_type', 'case')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query;
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async assertNotArchived(caseId: string, tenantId: string | undefined) {
    const query = this.supabase
      .from('archives').select('id')
      .eq('entity_id', caseId).eq('entity_type', 'case');
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data } = await query.maybeSingle();
    if (data) throw new ForbiddenException('This case is archived and cannot be modified');
  }
}
