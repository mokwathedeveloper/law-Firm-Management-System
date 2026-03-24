import { Injectable, Inject, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_ADMIN } from '../database/supabase.module';
import { CreateTenantInput } from './tenants.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class TenantsService {
  constructor(
    @Inject(SUPABASE_ADMIN) private supabase: SupabaseClient,
    private usersService: UsersService,
  ) {}

  async create(input: CreateTenantInput) {
    const { admin_email, admin_password, admin_name, ...tenantData } = input;

    // 1. Create the tenant
    const { data: tenant, error: tenantError } = await this.supabase
      .from('tenants')
      .insert({ ...tenantData, status: 'active' })
      .select()
      .single();

    if (tenantError) throw new BadRequestException(tenantError.message);

    try {
      // 2. Create the admin user for this tenant
      await this.usersService.createUser(
        {
          email: admin_email,
          password: admin_password,
          full_name: admin_name,
          role: 'admin',
        },
        tenant.id,
        true, // passwordResetRequired = true
      );
    } catch (userError: any) {
      // Rollback tenant creation if user creation fails (optional but recommended)
      await this.supabase.from('tenants').delete().eq('id', tenant.id);
      throw new BadRequestException(`Failed to create admin user: ${userError.message}`);
    }

    return tenant;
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
