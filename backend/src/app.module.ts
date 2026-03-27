import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { APP_GUARD, APP_FILTER } from '@nestjs/core';
import { join } from 'path';
import * as depthLimit from 'graphql-depth-limit';
import { LoggerModule } from 'nestjs-pino';
import { ThrottlerModule } from '@nestjs/throttler';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { SupabaseModule } from './database/supabase.module';
import { AuthModule } from './auth/auth.module';
import { TenantsModule } from './tenants/tenants.module';
import { UsersModule } from './users/users.module';
import { ClientsModule } from './clients/clients.module';
import { CasesModule } from './cases/cases.module';
import { TasksModule } from './tasks/tasks.module';
import { DocumentsModule } from './documents/documents.module';
import { HearingsModule } from './hearings/hearings.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { ArchivesModule } from './archives/archives.module';
import { HealthModule } from './health/health.module';
import { ActivitiesService } from './common/activities.service';
import { ActivitiesResolver } from './common/activities.resolver';
import { GqlThrottlerGuard } from './common/guards/throttler.guard';
import { ApolloLoggingPlugin } from './common/plugins/logging.plugin';
import { GqlHttpExceptionFilter } from './common/filters/gql-exception.filter';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    LoggerModule.forRoot({
      pinoHttp: {
        transport: process.env.NODE_ENV !== 'production' 
          ? { target: 'pino-pretty', options: { colorize: true } } 
          : undefined,
      },
    }),
    ThrottlerModule.forRoot([{
      ttl: 60000,
      limit: 60,
    }]),
    EventEmitterModule.forRoot(),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      context: ({ req, res }: { req: any; res: any }) => ({ req, res }),
      validationRules: [depthLimit(5)],
    }),
    SupabaseModule,
    AuthModule,
    TenantsModule,
    UsersModule,
    ClientsModule,
    CasesModule,
    TasksModule,
    DocumentsModule,
    HearingsModule,
    AnalyticsModule,
    ArchivesModule,
    HealthModule,
  ],
  providers: [
    ActivitiesService, 
    ActivitiesResolver,
    ApolloLoggingPlugin,
    {
      provide: APP_GUARD,
      useClass: GqlThrottlerGuard,
    },
    {
      provide: APP_FILTER,
      useClass: GqlHttpExceptionFilter,
    },
  ],
})
export class AppModule {}
