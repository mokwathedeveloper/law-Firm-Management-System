import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';
import { ActivitiesService } from '../common/activities.service';
import { CreateClientInput } from './clients.dto';

@Injectable()
export class ClientsService {
  constructor(
    @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
    private activities: ActivitiesService,
  ) {}

  async getClients(tenantId: string) {
    const { data, error } = await this.supabase
      .from('clients').select('*').eq('tenant_id', tenantId).order('full_name');
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async getClient(id: string, tenantId: string) {
    const { data, error } = await this.supabase
      .from('clients').select('*').eq('id', id).eq('tenant_id', tenantId).single();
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
