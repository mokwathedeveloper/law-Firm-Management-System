import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional } from 'class-validator';

@InputType()
export class ArchiveCaseInput {
  @Field() @IsNotEmpty() case_id: string;
  @Field({ nullable: true }) @IsOptional() reason?: string;
}
