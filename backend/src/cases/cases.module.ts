import { Module, forwardRef } from '@nestjs/common';
import { CasesResolver } from './cases.resolver';
import { CasesService } from './cases.service';
import { CasesRepository } from './cases.repository';
import { CasesLoader } from './cases.loader';
import { ActivitiesService } from '../common/activities.service';
import { ArchivesModule } from '../archives/archives.module';

@Module({ 
  imports: [forwardRef(() => ArchivesModule)],
  providers: [CasesResolver, CasesService, CasesRepository, CasesLoader, ActivitiesService],
  exports: [CasesService]
})
export class CasesModule {}
