import { Module } from '@nestjs/common';
import { DocumentsResolver } from './documents.resolver';
import { DocumentsService } from './documents.service';
import { ActivitiesService } from '../common/activities.service';

@Module({ providers: [DocumentsResolver, DocumentsService, ActivitiesService] })
export class DocumentsModule {}
