import { Module, forwardRef } from '@nestjs/common';
import { ArchivesResolver } from './archives.resolver';
import { ArchivesService } from './archives.service';
import { ActivitiesService } from '../common/activities.service';
import { CasesModule } from '../cases/cases.module';

@Module({ 
  imports: [forwardRef(() => CasesModule)],
  providers: [ArchivesResolver, ArchivesService, ActivitiesService],
  exports: [ArchivesService]
})
export class ArchivesModule {}
