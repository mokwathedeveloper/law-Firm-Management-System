import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class Client {
  @Field(() => ID) id: string;
  @Field() tenant_id: string;
  @Field() full_name: string;
  @Field({ nullable: true }) email?: string;
  @Field({ nullable: true }) phone?: string;
  @Field({ nullable: true }) company?: string;
  @Field({ nullable: true }) notes?: string;
  @Field() created_at: string;
}
