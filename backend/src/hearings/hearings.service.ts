import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';
import { ActivitiesService } from '../common/activities.service';
import { ScheduleHearingInput } from './hearings.dto';

@Injectable()
export class HearingsService {
  constructor(
    @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
    private activities: ActivitiesService,
  ) {}

  async getUpcoming(tenantId: string) {
    const { data, error } = await this.supabase
      .from('hearings')
      .select('id, case_id, title, court, scheduled_at, status, created_at, case:cases(title, case_number)')
      .eq('tenant_id', tenantId)
      .gte('scheduled_at', new Date().toISOString())
      .order('scheduled_at', { ascending: true });
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async getCaseHearings(caseId: string, tenantId: string) {
    const { data, error } = await this.supabase
      .from('hearings')
      .select('id, case_id, title, court, scheduled_at, status, created_at')
      .eq('case_id', caseId)
      .eq('tenant_id', tenantId)
      .order('scheduled_at', { ascending: true });
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async scheduleHearing(input: ScheduleHearingInput, tenantId: string, userId: string) {
    // Prevent scheduling in the past
    if (new Date(input.scheduled_at) < new Date()) {
      throw new BadRequestException('Cannot schedule a hearing in the past');
    }

    const { data, error } = await this.supabase
      .from('hearings').insert({ ...input, tenant_id: tenantId })
      .select().single();
    if (error) throw new BadRequestException(error.message);
    await this.activities.log(tenantId, userId, 'hearing.scheduled', 'hearing', data.id, input.case_id, { title: input.title, scheduled_at: input.scheduled_at });
    return data;
  }
}
