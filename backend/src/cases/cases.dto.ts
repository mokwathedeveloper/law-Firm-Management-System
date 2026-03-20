import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { CasePriority, CaseStatus } from './case.entity';

@InputType()
export class CreateCaseInput {
  @Field() @IsNotEmpty() title: string;
  @Field() @IsNotEmpty() case_number: string;
  @Field({ nullable: true }) @IsOptional() client_id?: string;
  @Field({ nullable: true }) @IsOptional() court?: string;
  @Field({ nullable: true }) @IsOptional() assigned_lawyer_id?: string;
  @Field(() => CasePriority, { nullable: true }) @IsOptional() @IsEnum(CasePriority) priority?: CasePriority;
}

@InputType()
export class UpdateCaseStatusInput {
  @Field() @IsNotEmpty() id: string;
  @Field(() => CaseStatus) @IsEnum(CaseStatus) status: CaseStatus;
}
