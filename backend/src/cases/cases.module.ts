import { Module, forwardRef } from '@nestjs/common';
import { CasesResolver } from './cases.resolver';
import { CasesService } from './cases.service';
import { CasesRepository } from './cases.repository';
import { ActivitiesService } from '../common/activities.service';
import { UsersModule } from '../users/users.module';
import { ClientsModule } from '../clients/clients.module';
import { ArchivesModule } from '../archives/archives.module';

@Module({ 
  imports: [
    UsersModule, 
    ClientsModule,
    forwardRef(() => ArchivesModule)
  ],
  providers: [CasesResolver, CasesService, CasesRepository, ActivitiesService],
  exports: [CasesService]
})
export class CasesModule {}
