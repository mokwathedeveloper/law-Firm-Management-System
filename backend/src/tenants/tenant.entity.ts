import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';

export enum TenantStatus {
  PENDING = 'pending',
  ACTIVE = 'active',
  SUSPENDED = 'suspended',
}

registerEnumType(TenantStatus, { name: 'TenantStatus' });

@ObjectType()
export class Tenant {
  @Field(() => ID) id: string;
  @Field() name: string;
  @Field() slug: string;
  @Field(() => TenantStatus) status: TenantStatus;
  @Field({ nullable: true }) plan?: string;
  @Field() created_at: string;
}
