import { Module } from '@nestjs/common';
import { HearingsResolver } from './hearings.resolver';
import { HearingsService } from './hearings.service';
import { ActivitiesService } from '../common/activities.service';
import { ArchivesModule } from '../archives/archives.module';

@Module({ 
  imports: [ArchivesModule],
  providers: [HearingsResolver, HearingsService, ActivitiesService] 
})
export class HearingsModule {}
