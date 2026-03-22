import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Case } from '../cases/case.entity';

@ObjectType()
export class Hearing {
  @Field(() => ID) id: string;
  @Field() tenant_id: string;
  @Field() case_id: string;
  @Field(() => Case, { nullable: true }) case?: Case;
  @Field() title: string;
  @Field({ nullable: true }) court?: string;
  @Field() scheduled_at: string;
  @Field({ nullable: true }) notes?: string;
  @Field() status: 'SCHEDULED' | 'COMPLETED' | 'ADJOURNED' | 'CANCELLED';
  @Field() created_at: string;
}
