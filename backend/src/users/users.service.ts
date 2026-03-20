import { Injectable, Inject, ForbiddenException, NotFoundException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';
import { ALL_ROLES } from '../common/roles';
import { UpdateProfileInput, UpdateUserRoleInput } from './users.dto';

@Injectable()
export class UsersService {
  constructor(@Inject(SUPABASE_CLIENT) private supabase: SupabaseClient) {}

  async getTeamMembers(tenantId: string) {
    const { data, error } = await this.supabase
      .from('users')
      .select('id, tenant_id, email, full_name, role, avatar_url, created_at')
      .eq('tenant_id', tenantId)
      .order('created_at', { ascending: true });
    if (error) throw new Error('Failed to fetch team members');
    return data;
  }

  async getProfile(userId: string, tenantId: string) {
    const { data, error } = await this.supabase
      .from('users')
      .select('id, tenant_id, email, full_name, role, avatar_url, created_at')
      .eq('id', userId)
      .eq('tenant_id', tenantId)
      .single();
    if (error || !data) throw new NotFoundException('User not found');
    return data;
  }

  async updateOwnProfile(userId: string, tenantId: string, input: UpdateProfileInput) {
    const { data, error } = await this.supabase
      .from('users')
      .update({ ...input })
      .eq('id', userId)
      .eq('tenant_id', tenantId)
      .select('id, tenant_id, email, full_name, role, avatar_url, created_at')
      .single();
    if (error) throw new Error('Failed to update profile');
    return data;
  }

  async updateUserRole(tenantId: string, input: UpdateUserRoleInput) {
    if (!(ALL_ROLES as readonly string[]).includes(input.role)) {
      throw new ForbiddenException(`Invalid role: ${input.role}`);
    }
    const { data, error } = await this.supabase
      .from('users')
      .update({ role: input.role })
      .eq('id', input.user_id)
      .eq('tenant_id', tenantId)
      .select('id, tenant_id, email, full_name, role, avatar_url, created_at')
      .single();
    if (error || !data) throw new NotFoundException('User not found in this tenant');
    return data;
  }
}
