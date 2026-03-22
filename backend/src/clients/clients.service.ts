import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';
import { ActivitiesService } from '../common/activities.service';
import { CreateClientInput } from './clients.dto';

const CLIENT_COLUMNS = 'id, tenant_id, full_name, email, phone, company, notes, created_at';

@Injectable()
export class ClientsService {
  constructor(
    @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
    private activities: ActivitiesService,
  ) {}

  async getClients(tenantId: string | undefined, limit = 50, offset = 0) {
    const query = this.supabase
      .from('clients').select(CLIENT_COLUMNS)
      .order('full_name')
      .range(offset, offset + limit - 1);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query;
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async getClient(id: string, tenantId: string | undefined) {
    const query = this.supabase
      .from('clients').select(CLIENT_COLUMNS).eq('id', id);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query.single();
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async createClient(input: CreateClientInput, tenantId: string, userId: string) {
    const { data, error } = await this.supabase
      .from('clients').insert({ ...input, tenant_id: tenantId })
      .select().single();
    if (error) throw new BadRequestException(error.message);
    await this.activities.log(tenantId, userId, 'client.created', 'client', data.id, undefined, { name: input.full_name });
    return data;
  }
}
