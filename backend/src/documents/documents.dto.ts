import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional } from 'class-validator';

@InputType()
export class UploadDocumentInput {
  @Field() @IsNotEmpty() case_id: string;
  @Field() @IsNotEmpty() name: string;
  @Field() @IsNotEmpty() storage_path: string;
  @Field({ nullable: true }) @IsOptional() type?: string;
  @Field({ nullable: true }) @IsOptional() size_bytes?: number;
}
