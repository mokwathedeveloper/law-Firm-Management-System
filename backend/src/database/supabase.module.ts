import { Module, Global, Scope, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { REQUEST } from '@nestjs/core';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_CLIENT = 'SUPABASE_CLIENT';
export const SUPABASE_ADMIN = 'SUPABASE_ADMIN';

@Global()
@Module({
  providers: [
    {
      provide: SUPABASE_ADMIN,
      inject: [ConfigService],
      useFactory: (config: ConfigService): SupabaseClient =>
        createClient(
          config.getOrThrow('SUPABASE_URL'),
          config.getOrThrow('SUPABASE_SERVICE_KEY'),
        ),
    },
    {
      provide: SUPABASE_CLIENT,
      scope: Scope.REQUEST,
      inject: [ConfigService, REQUEST, SUPABASE_ADMIN],
      useFactory: (config: ConfigService, request: any): SupabaseClient => {
        // Extract JWT from request (GraphQL or REST)
        const gqlReq = request.req || request;
        const authHeader = gqlReq?.headers?.authorization;
        const token = authHeader?.replace('Bearer ', '');

        // Initialize client with user's own token
        // This forces Postgres to enforce RLS natively
        const supabaseKey = config.get('SUPABASE_ANON_KEY') || config.getOrThrow('SUPABASE_SERVICE_KEY');
        
        return createClient(
          config.getOrThrow('SUPABASE_URL'),
          supabaseKey,
          {
            global: {
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          },
        );
      },
    },
  ],
  exports: [SUPABASE_CLIENT, SUPABASE_ADMIN],
})
export class SupabaseModule {}
