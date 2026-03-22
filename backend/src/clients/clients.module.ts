import { Module } from '@nestjs/common';
import { ClientsResolver } from './clients.resolver';
import { ClientsService } from './clients.service';
import { ActivitiesService } from '../common/activities.service';

@Module({ 
  providers: [ClientsResolver, ClientsService, ActivitiesService],
  exports: [ClientsService]
})
export class ClientsModule {}
