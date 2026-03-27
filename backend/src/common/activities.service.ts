import { Injectable, Inject, Logger } from '@nestjs/common';
import { SupabaseClient } from '@supabase/supabase-js';
import { SUPABASE_CLIENT, SUPABASE_ADMIN } from '../database/supabase.module';
import { EventEmitter2, OnEvent } from '@nestjs/event-emitter';
import { ActivityLoggedEvent } from './events/activity.events';

@Injectable()
export class ActivitiesService {
  private readonly logger = new Logger(ActivitiesService.name);

  constructor(
    @Inject(SUPABASE_ADMIN) private supabaseAdmin: SupabaseClient,
    @Inject(SUPABASE_CLIENT) private supabase: SupabaseClient,
    private eventEmitter: EventEmitter2,
  ) {}

  /**
   * High-performance logging: emits an event and returns immediately.
   * Does NOT wait for DB write.
   */
  async log(
    tenantId: string,
    userId: string,
    action: string,
    entityType: string,
    entityId: string,
    caseId?: string,
    metadata?: Record<string, unknown>,
  ) {
    this.eventEmitter.emit(
      'activity.logged',
      new ActivityLoggedEvent(tenantId, userId, action, entityType, entityId, caseId, metadata),
    );
  }

  /**
   * Async event listener to handle the actual DB insert using ADMIN privileges
   * to ensure audit logs are written even if user permissions are tight.
   */
  @OnEvent('activity.logged')
  async handleActivityLoggedEvent(event: ActivityLoggedEvent) {
    try {
      const { error } = await this.supabaseAdmin.from('activities').insert({
        tenant_id: event.tenantId,
        user_id: event.userId,
        action: event.action,
        entity_type: event.entityType,
        entity_id: event.entityId,
        case_id: event.caseId ?? null,
        metadata: event.metadata ?? null,
      });

      if (error) {
        this.logger.error(`Failed to persist activity log: ${error.message}`, error.stack);
      }
    } catch (err: any) {
      this.logger.error(`Error in handleActivityLoggedEvent: ${err.message}`, err.stack);
    }
  }

  async getForCase(caseId: string, tenantId: string | undefined) {
    const query = this.supabase
      .from('activities')
      .select('id, action, entity_type, entity_id, created_at, user_id, case_id, users(full_name, avatar_url)')
      .eq('case_id', caseId)
      .order('created_at', { ascending: false })
      .limit(50);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  }

  async getRecent(tenantId: string | undefined, limit = 10) {
    const query = this.supabase
      .from('activities')
      .select('id, action, entity_type, entity_id, created_at, user_id, case_id, users(full_name, avatar_url)')
      .order('created_at', { ascending: false })
      .limit(limit);
    if (tenantId) query.eq('tenant_id', tenantId);
    const { data, error } = await query;
    if (error) throw error;
    return data;
  }
}
