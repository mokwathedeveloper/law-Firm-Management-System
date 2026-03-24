import { InputType, Field } from '@nestjs/graphql';
import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

@InputType()
export class CreateUserInput {
  @Field()
  @IsEmail()
  email: string;

  @Field()
  @IsNotEmpty()
  @IsString()
  @MinLength(6)
  password: string;

  @Field()
  @IsNotEmpty()
  @IsString()
  full_name: string;

  @Field()
  @IsNotEmpty()
  @IsString()
  role: string;

  @Field({ nullable: true })
  password_reset_required?: boolean;
}

@InputType()
export class UpdateProfileInput {
  @Field({ nullable: true }) full_name?: string;
  @Field({ nullable: true }) avatar_url?: string;
}

@InputType()
export class UpdateUserRoleInput {
  @Field() user_id: string;
  @Field() role: string;
}
