import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';
import { CasePriority } from '../cases/case.entity';

export enum TaskStatus {
  TODO = 'TODO',
  IN_PROGRESS = 'IN_PROGRESS',
  REVIEW = 'REVIEW',
  COMPLETED = 'COMPLETED',
}

registerEnumType(TaskStatus, { name: 'TaskStatus' });

export enum TaskType {
  FILING = 'FILING',
  DRAFTING = 'DRAFTING',
  COURT_ATTENDANCE = 'COURT_ATTENDANCE',
  DOCUMENT_SERVICE = 'DOCUMENT_SERVICE',
  CLIENT_MEETING = 'CLIENT_MEETING',
  GENERAL = 'GENERAL',
}

registerEnumType(TaskType, { name: 'TaskType' });

@ObjectType()
export class Task {
  @Field(() => ID) id: string;
  @Field() tenant_id: string;
  @Field({ nullable: true }) case_id?: string;
  @Field() title: string;
  @Field({ nullable: true }) description?: string;
  @Field({ nullable: true }) feedback?: string;
  @Field(() => TaskStatus) status: TaskStatus;
  @Field(() => TaskType) type: TaskType;
  @Field(() => CasePriority) priority: CasePriority;
  @Field({ nullable: true }) assignee_id?: string;
  @Field({ nullable: true }) due_date?: string;
  @Field() created_at: string;
}
