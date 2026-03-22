import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';

export enum CaseStatus {
  INTAKE = 'INTAKE',
  DRAFTING = 'DRAFTING',
  FILING = 'FILING',
  SERVICE = 'SERVICE',
  HEARING = 'HEARING',
  JUDGMENT = 'JUDGMENT',
  CLOSED = 'CLOSED',
}

export enum CasePriority {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  URGENT = 'URGENT',
}

registerEnumType(CaseStatus, { name: 'CaseStatus' });
registerEnumType(CasePriority, { name: 'CasePriority' });

import { UserEntity } from '../users/user.entity';
import { Client } from '../clients/client.entity';

@ObjectType()
export class Case {
  @Field(() => ID) id: string;
  @Field() tenant_id: string;
  @Field() case_number: string;
  @Field() title: string;
  @Field({ nullable: true }) client_id?: string;
  @Field(() => Client, { nullable: true }) client?: Client;
  @Field({ nullable: true }) court?: string;
  @Field(() => CaseStatus) status: CaseStatus;
  @Field(() => CasePriority) priority: CasePriority;
  @Field({ nullable: true }) assigned_lawyer_id?: string;
  @Field(() => UserEntity, { nullable: true }) assigned_lawyer?: UserEntity;
  @Field() opened_at: string;
  @Field({ nullable: true }) closed_at?: string;
  @Field() created_at: string;
}
