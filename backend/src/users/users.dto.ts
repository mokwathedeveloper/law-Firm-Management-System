import { InputType, Field } from '@nestjs/graphql';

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
