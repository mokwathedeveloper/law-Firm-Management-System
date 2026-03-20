import { ObjectType, Field, ID } from '@nestjs/graphql';

@ObjectType()
export class Hearing {
  @Field(() => ID) id: string;
  @Field() tenant_id: string;
  @Field() case_id: string;
  @Field() title: string;
  @Field({ nullable: true }) court?: string;
  @Field() scheduled_at: string;
  @Field({ nullable: true }) notes?: string;
  @Field() status: string;
  @Field() created_at: string;
}
