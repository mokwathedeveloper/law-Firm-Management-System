import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';

export enum TaskStatus {
  TODO = 'todo',
  IN_PROGRESS = 'in_progress',
  REVIEW = 'review',
  COMPLETED = 'completed',
}

registerEnumType(TaskStatus, { name: 'TaskStatus' });

export enum TaskType {
  FILING = 'filing',
  DRAFTING = 'drafting',
  COURT_ATTENDANCE = 'court_attendance',
  DOCUMENT_SERVICE = 'document_service',
  CLIENT_MEETING = 'client_meeting',
  GENERAL = 'general',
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
  @Field() priority: string;
  @Field({ nullable: true }) assignee_id?: string;
  @Field({ nullable: true }) due_date?: string;
  @Field() created_at: string;
}
