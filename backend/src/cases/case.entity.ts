import { ObjectType, Field, ID, registerEnumType } from '@nestjs/graphql';

export enum CaseStatus {
  INTAKE = 'intake',
  DRAFTING = 'drafting',
  FILING = 'filing',
  SERVICE = 'service',
  HEARING = 'hearing',
  JUDGMENT = 'judgment',
  CLOSED = 'closed',
}

export enum CasePriority {
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  URGENT = 'urgent',
}

registerEnumType(CaseStatus, { name: 'CaseStatus' });
registerEnumType(CasePriority, { name: 'CasePriority' });

@ObjectType()
export class Case {
  @Field(() => ID) id: string;
  @Field() tenant_id: string;
  @Field() case_number: string;
  @Field() title: string;
  @Field({ nullable: true }) client_id?: string;
  @Field({ nullable: true }) court?: string;
  @Field(() => CaseStatus) status: CaseStatus;
  @Field(() => CasePriority) priority: CasePriority;
  @Field({ nullable: true }) assigned_lawyer_id?: string;
  @Field() opened_at: string;
  @Field({ nullable: true }) closed_at?: string;
  @Field() created_at: string;
}
