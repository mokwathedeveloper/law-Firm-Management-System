import { Module } from '@nestjs/common';
import { CasesService } from './cases.service';
import { CasesResolver } from './cases.resolver';
import { CasesRepository } from './cases.repository';
import { CasesLoader } from './cases.loader';
import { ActivitiesService } from '../common/activities.service';
import { GetCasesUseCase } from './use-cases/get-cases.use-case';
import { CreateCaseUseCase } from './use-cases/create-case.use-case';
import { GetCaseUseCase } from './use-cases/get-case.use-case';
import { UpdateCaseStatusUseCase } from './use-cases/update-case-status.use-case';

@Module({
  providers: [
    CasesService, 
    CasesResolver, 
    CasesRepository, 
    CasesLoader, 
    ActivitiesService,
    GetCasesUseCase,
    CreateCaseUseCase,
    GetCaseUseCase,
    UpdateCaseStatusUseCase,
  ],
  exports: [CasesService, CasesRepository],
})
export class CasesModule {}
