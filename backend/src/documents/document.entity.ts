import { ObjectType, Field, ID } from '@nestjs/graphql';
import { Case } from '../cases/case.entity';

@ObjectType()
export class Document {
  @Field(() => ID) id: string;
  @Field() tenant_id: string;
  @Field({ nullable: true }) case_id?: string;
  @Field(() => Case, { nullable: true }) case?: Case;
  @Field() name: string;
  @Field() type: 'DOCUMENT' | 'EVIDENCE';
  @Field() storage_path: string;
  @Field({ nullable: true }) size_bytes?: number;
  @Field({ nullable: true }) uploaded_by?: string;
  @Field() created_at: string;
}

@ObjectType()
export class SignedUrl {
  @Field() url: string;
  @Field() expires_at: string;
}
