import { Resolver, Query, Mutation, Args, ResolveField, Parent } from '@nestjs/graphql';
import { UseGuards, BadRequestException } from '@nestjs/common';
import { Case } from './case.entity';
import { CreateCaseInput, UpdateCaseStatusInput, PaginatedCases } from './cases.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { NotArchivedGuard } from '../common/guards/not-archived.guard';
import { RequirePermission } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.type';
import { UserEntity } from '../users/user.entity';
import { Client } from '../clients/client.entity';
import { CasesLoader } from './cases.loader';
import { GetCasesUseCase } from './use-cases/get-cases.use-case';
import { CreateCaseUseCase } from './use-cases/create-case.use-case';
import { GetCaseUseCase } from './use-cases/get-case.use-case';
import { UpdateCaseStatusUseCase } from './use-cases/update-case-status.use-case';

@Resolver(() => Case)
@UseGuards(GqlAuthGuard, RolesGuard)
export class CasesResolver {
  constructor(
    private casesLoader: CasesLoader,
    private getCasesUseCase: GetCasesUseCase,
    private getCaseUseCase: GetCaseUseCase,
    private createCaseUseCase: CreateCaseUseCase,
    private updateCaseStatusUseCase: UpdateCaseStatusUseCase,
  ) {}

  @ResolveField(() => UserEntity, { nullable: true })
  async assigned_lawyer(@Parent() c: Case) {
    if (!c.assigned_lawyer_id) return null;
    return this.casesLoader.usersLoader.load(c.assigned_lawyer_id);
  }

  @ResolveField(() => Client, { nullable: true })
  async client(@Parent() c: Case) {
    if (!c.client_id) return null;
    return this.casesLoader.clientsLoader.load(c.client_id);
  }

  @Query(() => PaginatedCases)
  @RequirePermission('case:read')
  async cases(
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.getCasesUseCase.execute(resolvedTenantId, limit, offset);
  }

  @Query(() => Case)
  @RequirePermission('case:read')
  async case(
    @Args('id') id: string, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    const c = await this.getCaseUseCase.execute(id, resolvedTenantId);
    if (!c) throw new BadRequestException('Case not found');
    return c;
  }

  @Mutation(() => Case)
  @RequirePermission('case:create')
  async createCase(
    @Args('input') input: CreateCaseInput, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    if (!resolvedTenantId) throw new BadRequestException('super_admin must provide a tenantId context to create cases');
    try {
      return await this.createCaseUseCase.execute(input, resolvedTenantId, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to create case');
    }
  }

  @Mutation(() => Case)
  @RequirePermission('case:update_status')
  @UseGuards(NotArchivedGuard)
  async updateCaseStatus(
    @Args('input') input: UpdateCaseStatusInput, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    try {
      return await this.updateCaseStatusUseCase.execute(input, resolvedTenantId, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to update case status');
    }
  }
}
