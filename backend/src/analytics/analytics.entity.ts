import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()
export class StatusCount {
  @Field() status: string;
  @Field(() => Int) count: number;
}

@ObjectType()
export class DashboardStats {
  @Field(() => Int) activeCases: number;
  @Field(() => Int) pendingTasks: number;
  @Field(() => Int) upcomingHearings: number;
  @Field(() => Int) totalClients: number;
  @Field(() => Int) documentsUploaded: number;
  @Field(() => [StatusCount]) statusBreakdown: StatusCount[];
}
