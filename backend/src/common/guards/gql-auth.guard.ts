import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Inject, Logger } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ConfigService } from '@nestjs/config';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_ADMIN } from '../../database/supabase.module';

@Injectable()
export class GqlAuthGuard implements CanActivate {
  private readonly logger = new Logger(GqlAuthGuard.name);
  private cache = new Map<string, { data: any; expiry: number }>();
  private readonly TTL = 60 * 1000; // 60 seconds cache

  constructor(
    @Inject(SUPABASE_ADMIN) private supabase: SupabaseClient,
    private config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ctx = GqlExecutionContext.create(context);
    const req = ctx.getContext().req;
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) {
      throw new UnauthorizedException('Authentication token missing. Please log in.');
    }

    // 1. Check Cache
    const cached = this.cache.get(token);
    if (cached && cached.expiry > Date.now()) {
      req.user = cached.data;
      return true;
    }

    // 2. Fetch from Supabase
    let user;
    try {
      const { data, error } = await this.supabase.auth.getUser(token);
      if (error || !data?.user) {
        this.logger.error(`Token validation failed: ${error?.message || 'Invalid user'}`);
        throw new UnauthorizedException('Your session is invalid or expired. Please log in again.');
      }
      user = data.user;
    } catch (err: any) {
      if (err instanceof UnauthorizedException) throw err;
      this.logger.error(`Supabase Auth Connection Error: ${err.message}`);
      throw new UnauthorizedException('Authentication service unreachable. Check your internet connection.');
    }

    let profile;
    try {
      const { data, error } = await this.supabase
        .from('users')
        .select('*, tenant:tenants(status)')
        .eq('id', user.id)
        .single();
      
      if (error || !data) {
        this.logger.error(`Profile not found for UID: ${user.id} - ${error?.message}`);
        throw new UnauthorizedException('User profile not initialized. Contact your administrator.');
      }
      profile = data;
    } catch (err: any) {
      if (err instanceof UnauthorizedException) throw err;
      this.logger.error(`Database Connection Error: ${err.message}`);
      throw new UnauthorizedException('Database service unreachable. Check your connection.');
    }

    const isSuperAdmin = profile.role === 'super_admin';

    // Non-super_admin must have a valid tenant assigned
    if (!isSuperAdmin && !profile.tenant_id) {
      this.logger.warn(`User ${user.id} has no tenant_id assigned`);
      throw new UnauthorizedException('User has no tenant assigned');
    }

    const tenantStatus = profile.tenant?.status;
    if (!isSuperAdmin && tenantStatus !== 'active') {
      this.logger.warn(`Access denied for ${user.id} (Firm ${profile.tenant_id}): status is ${tenantStatus}`);
      throw new UnauthorizedException(`Your law firm is currently ${tenantStatus || 'pending admission'}. Please contact the administrator.`);
    }

    // super_admin has no tenant context — set tenant_id to undefined explicitly
    const userData = { ...user, ...profile, tenant_id: isSuperAdmin ? undefined : profile.tenant_id };
    
    // 3. Update Cache
    this.cache.set(token, { data: userData, expiry: Date.now() + this.TTL });
    
    req.user = userData;
    return true;
  }
}
