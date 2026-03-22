import { Module } from '@nestjs/common';
import { TasksResolver } from './tasks.resolver';
import { TasksService } from './tasks.service';
import { TasksRepository } from './tasks.repository';
import { ActivitiesService } from '../common/activities.service';
import { ArchivesModule } from '../archives/archives.module';

@Module({ 
  imports: [ArchivesModule],
  providers: [TasksResolver, TasksService, TasksRepository, ActivitiesService] 
})
export class TasksModule {}
