import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_ADMIN } from '../database/supabase.module';
import { CreateTenantInput } from './tenants.dto';

@Injectable()
export class TenantsService {
  constructor(@Inject(SUPABASE_ADMIN) private supabase: SupabaseClient) {}

  async create(input: CreateTenantInput) {
    const { data, error } = await this.supabase
      .from('tenants')
      .insert({ ...input, status: 'active' })
      .select()
      .single();
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async findAll() {
    const { data, error } = await this.supabase
      .from('tenants')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async findById(id: string) {
    const { data, error } = await this.supabase
      .from('tenants')
      .select('*')
      .eq('id', id)
      .single();
    if (error) throw new BadRequestException(error.message);
    return data;
  }

  async activate(id: string) {
    const { data, error } = await this.supabase
      .from('tenants')
      .update({ status: 'active' })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new BadRequestException(error.message);
    return data;
  }
}
