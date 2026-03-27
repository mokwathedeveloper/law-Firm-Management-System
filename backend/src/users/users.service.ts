import { Injectable, Inject, ForbiddenException, NotFoundException, BadRequestException } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT, SUPABASE_ADMIN } from '../database/supabase.module';
import { ALL_ROLES } from '../common/roles';
import { CreateUserInput, UpdateProfileInput, UpdateUserRoleInput } from './users.dto';

@Injectable()
export class UsersService {
  constructor(
    @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
    @Inject(SUPABASE_ADMIN) private supabaseAdmin: SupabaseClient,
  ) {}

  async createUser(input: CreateUserInput, tenantId: string, passwordResetRequired = false) {
    if (!(ALL_ROLES as readonly string[]).includes(input.role)) {
      throw new ForbiddenException(`Invalid role: ${input.role}`);
    }

    // 1. Create user in Supabase Auth via Admin API
    const { data: { user }, error } = await this.supabaseAdmin.auth.admin.createUser({
      email: input.email,
      password: input.password,
      email_confirm: true,
      user_metadata: {
        full_name: input.full_name,
      },
      app_metadata: {
        tenant_id: tenantId,
        role: input.role,
        password_reset_required: passwordResetRequired,
      }
    });

    if (error || !user) {
      throw new BadRequestException(error?.message || 'Failed to create user');
    }

    // 2. Profile is automatically created by DB trigger 'handle_new_user'
    // but we return the newly created profile
    return this.getProfile(user.id, tenantId);
  }

  async getTeamMembers(tenantId: string | undefined, limit = 50, offset = 0) {
    const query = this.supabase
      .from('users')
      .select('id, tenant_id, email, full_name, role, avatar_url, password_reset_required, created_at')
      .order('created_at', { ascending: true })
      .range(offset, offset + limit - 1);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query;
    if (error) throw new Error('Failed to fetch team members');
    return data;
  }

  async getProfile(userId: string, tenantId?: string) {
    const query = this.supabase
      .from('users')
      .select('id, tenant_id, email, full_name, role, avatar_url, password_reset_required, created_at')
      .eq('id', userId);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query.single();
    if (error || !data) throw new NotFoundException('User not found');
    return data;
  }

  async updateOwnProfile(userId: string, tenantId: string, input: UpdateProfileInput) {
    const { data, error } = await this.supabase
      .from('users')
      .update({ ...input })
      .eq('id', userId)
      .eq('tenant_id', tenantId)
      .select('id, tenant_id, email, full_name, role, avatar_url, password_reset_required, created_at')
      .single();
    if (error) throw new Error('Failed to update profile');
    return data;
  }

  async changePassword(userId: string, tenantId: string, newPassword: string) {
    // 1. Update password in Supabase Auth
    const { error: authError } = await this.supabaseAdmin.auth.admin.updateUserById(userId, {
      password: newPassword,
    });

    if (authError) throw new BadRequestException(`Failed to change password: ${authError.message}`);

    // 2. Clear the password_reset_required flag in public.users
    const { data, error } = await this.supabase
      .from('users')
      .update({ password_reset_required: false })
      .eq('id', userId)
      .eq('tenant_id', tenantId)
      .select('id, tenant_id, email, full_name, role, avatar_url, password_reset_required, created_at')
      .single();

    if (error) throw new BadRequestException('Password changed but profile update failed');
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
      .select('id, tenant_id, email, full_name, role, avatar_url, password_reset_required, created_at')
      .single();
    if (error || !data) throw new NotFoundException('User not found in this tenant');
    return data;
  }

  /**
   * Permanently delete a user account and all associated profile data.
   * Leverages Supabase Admin API for auth.users deletion.
   */
  async deleteAccount(userId: string, tenantId: string) {
    // 1. Verify existence in this tenant before allowing admin delete
    await this.getProfile(userId, tenantId);

    // 2. Delete from Supabase Auth (cascades to public.users via DB FK)
    const { error } = await this.supabaseAdmin.auth.admin.deleteUser(userId);
    
    if (error) {
      throw new BadRequestException(`Failed to delete account: ${error.message}`);
    }

    return true;
  }
}
