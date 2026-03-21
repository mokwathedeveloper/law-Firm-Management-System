import { Injectable, CanActivate, ExecutionContext, UnauthorizedException, Inject } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ConfigService } from '@nestjs/config';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_ADMIN } from '../../database/supabase.module';

@Injectable()
export class GqlAuthGuard implements CanActivate {
  private static cache = new Map<string, { data: any; expiry: number }>();
  private readonly TTL = 60 * 1000; // 60 seconds cache

  constructor(
    @Inject(SUPABASE_ADMIN) private supabase: SupabaseClient,
    private config: ConfigService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ctx = GqlExecutionContext.create(context);
    const req = ctx.getContext().req;
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (!token) throw new UnauthorizedException();

    // 1. Check Cache
    const cached = GqlAuthGuard.cache.get(token);
    if (cached && cached.expiry > Date.now()) {
      req.user = cached.data;
      return true;
    }

    // 2. Fetch from Supabase
    const { data: { user }, error } = await this.supabase.auth.getUser(token);
    if (error || !user) throw new UnauthorizedException();

    const { data: profile, error: profileError } = await this.supabase
      .from('users')
      .select('*, tenant:tenants(status)')
      .eq('id', user.id)
      .single();

    if (profileError || !profile) throw new UnauthorizedException('User profile not found');
    if (!profile.tenant_id) throw new UnauthorizedException('User has no tenant assigned');

    const isSuperAdmin = profile.role === 'super_admin';
    const tenantStatus = profile.tenant?.status;

    if (!isSuperAdmin && tenantStatus !== 'active') {
      throw new UnauthorizedException(`Your law firm is currently ${tenantStatus || 'pending admission'}. Please contact the administrator.`);
    }

    const userData = { ...user, ...profile };
    
    // 3. Update Cache
    GqlAuthGuard.cache.set(token, { data: userData, expiry: Date.now() + this.TTL });
    
    req.user = userData;
    return true;
  }
}
