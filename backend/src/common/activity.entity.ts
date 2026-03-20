import { ObjectType, Field, ID } from '@nestjs/graphql';
import { UserEntity } from '../users/user.entity';

@ObjectType()
export class Activity {
  @Field(() => ID) id: string;
  @Field() tenant_id: string;
  @Field({ nullable: true }) case_id?: string;
  @Field({ nullable: true }) user_id?: string;
  @Field(() => UserEntity, { nullable: true }) users?: UserEntity;
  @Field() action: string;
  @Field({ nullable: true }) entity_type?: string;
  @Field({ nullable: true }) entity_id?: string;
  @Field() created_at: string;
}
