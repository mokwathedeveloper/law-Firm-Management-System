import { Injectable, Inject, Scope } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT } from '../database/supabase.module';
import * as DataLoader from 'dataloader';

/**
 * Request-scoped loader that batches user and client lookups
 * to eliminate N+1 queries from CasesResolver ResolveFields.
 */
@Injectable({ scope: Scope.REQUEST })
export class CasesLoader {
  constructor(@Inject(SUPABASE_CLIENT) private supabase: SupabaseClient) {}

  public readonly usersLoader = new DataLoader<string, any>(async (keys: readonly string[]) => {
    const { data } = await this.supabase
      .from('users')
      .select('id, tenant_id, email, full_name, role, avatar_url, created_at')
      .in('id', keys);
    
    const userMap = new Map((data || []).map(u => [u.id, u]));
    return keys.map(key => userMap.get(key) || null);
  });

  public readonly clientsLoader = new DataLoader<string, any>(async (keys: readonly string[]) => {
    const { data } = await this.supabase
      .from('clients')
      .select('id, tenant_id, full_name, email, phone, company, notes, created_at')
      .in('id', keys);
    
    const clientMap = new Map((data || []).map(c => [c.id, c]));
    return keys.map(key => clientMap.get(key) || null);
  });
}
