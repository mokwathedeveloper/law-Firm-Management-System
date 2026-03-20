import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Case } from '../cases/case.entity';

@ObjectType()
export class Archive {
  @Field(() => ID) id: string;
  @Field() tenant_id: string;
  @Field() entity_type: string;
  @Field() entity_id: string;
  @Field() case_id: string;
  @Field({ nullable: true }) archived_by?: string;
  @Field({ nullable: true }) reason?: string;
  @Field() created_at: string;
  @Field() archived_at: string;
  @Field(() => Case, { nullable: true }) case?: Case;
}
