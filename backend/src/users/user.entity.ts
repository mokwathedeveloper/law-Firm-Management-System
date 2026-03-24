import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class UserEntity {
  @Field(() => ID) id: string;
  @Field() tenant_id: string;
  @Field() email: string;
  @Field({ nullable: true }) full_name?: string;
  @Field() role: string;
  @Field({ nullable: true }) avatar_url?: string;
  @Field(() => [String], { nullable: true }) permissions?: string[];
  @Field() password_reset_required: boolean;
  @Field() created_at: string;
}
