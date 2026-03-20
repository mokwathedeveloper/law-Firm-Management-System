import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsOptional, IsEmail } from 'class-validator';

@InputType()
export class CreateClientInput {
  @Field() @IsNotEmpty() full_name: string;
  @Field({ nullable: true }) @IsOptional() @IsEmail() email?: string;
  @Field({ nullable: true }) @IsOptional() phone?: string;
  @Field({ nullable: true }) @IsOptional() company?: string;
  @Field({ nullable: true }) @IsOptional() notes?: string;
}
