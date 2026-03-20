import { Module } from '@nestjs/common';
import { ArchivesResolver } from './archives.resolver';
import { ArchivesService } from './archives.service';
import { ActivitiesService } from '../common/activities.service';
import { CasesModule } from '../cases/cases.module';

@Module({ 
  imports: [CasesModule],
  providers: [ArchivesResolver, ArchivesService, ActivitiesService] 
})
export class ArchivesModule {}
