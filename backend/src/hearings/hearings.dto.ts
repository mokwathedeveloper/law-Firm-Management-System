import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional } from 'class-validator';

@InputType()
export class ScheduleHearingInput {
  @Field() @IsNotEmpty() case_id: string;
  @Field() @IsNotEmpty() title: string;
  @Field() @IsNotEmpty() scheduled_at: string;
  @Field({ nullable: true }) @IsOptional() court?: string;
  @Field({ nullable: true }) @IsOptional() notes?: string;
}
