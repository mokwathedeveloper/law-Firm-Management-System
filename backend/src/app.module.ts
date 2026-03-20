import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { join } from 'path';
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
import { ActivitiesService } from './common/activities.service';
import { ActivitiesResolver } from './common/activities.resolver';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: join(process.cwd(), 'src/schema.gql'),
      sortSchema: true,
      context: ({ req }: { req: unknown }) => ({ req }),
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
  ],
  providers: [ActivitiesService, ActivitiesResolver],
})
export class AppModule {}
