import { InputType, Field } from '@nestjs/graphql';
import { IsNotEmpty, IsString, MinLength } from 'class-validator';

@InputType()
export class CreateTenantInput {
  @Field()
  @IsNotEmpty()
  @IsString()
  @MinLength(3)
  name: string;

  @Field()
  @IsNotEmpty()
  @IsString()
  slug: string;
}
