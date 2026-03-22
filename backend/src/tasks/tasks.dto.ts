import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { TaskStatus, TaskType } from './task.entity';
import { CasePriority } from '../cases/case.entity';

@InputType()
export class AssignTaskInput {
  @Field() @IsNotEmpty() case_id: string;
  @Field() @IsNotEmpty() title: string;
  @Field({ nullable: true }) @IsOptional() description?: string;
  @Field({ nullable: true }) @IsOptional() assignee_id?: string;
  @Field({ nullable: true }) @IsOptional() due_date?: string;
  @Field(() => CasePriority, { nullable: true }) @IsOptional() @IsEnum(CasePriority) priority?: CasePriority;
  @Field(() => TaskType, { nullable: true }) @IsOptional() @IsEnum(TaskType) type?: TaskType;
}

@InputType()
export class UpdateTaskStatusInput {
  @Field() @IsNotEmpty() id: string;
  @Field(() => TaskStatus) @IsEnum(TaskStatus) status: TaskStatus;
}

@InputType()
export class UpdateTaskFeedbackInput {
  @Field() @IsNotEmpty() id: string;
  @Field() @IsNotEmpty() feedback: string;
}
