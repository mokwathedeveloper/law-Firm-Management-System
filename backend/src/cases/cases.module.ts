import { Module } from '@nestjs/common';
import { CasesResolver } from './cases.resolver';
import { CasesService } from './cases.service';
import { CasesRepository } from './cases.repository';
import { ActivitiesService } from '../common/activities.service';

@Module({ 
  providers: [CasesResolver, CasesService, CasesRepository, ActivitiesService],
  exports: [CasesService]
})
export class CasesModule {}
