import { Resolver, Query, Mutation, Args, ResolveField, Parent } from '@nestjs/graphql';
import { UseGuards, BadRequestException } from '@nestjs/common';
import { CasesService } from './cases.service';
import { Case } from './case.entity';
import { CreateCaseInput, UpdateCaseStatusInput } from './cases.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { NotArchivedGuard } from '../common/guards/not-archived.guard';
import { RequirePermission } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.type';
import { UserEntity } from '../users/user.entity';
import { Client } from '../clients/client.entity';
import { CasesLoader } from './cases.loader';

@Resolver(() => Case)
@UseGuards(GqlAuthGuard, RolesGuard)
export class CasesResolver {
  constructor(
    private casesService: CasesService,
    private casesLoader: CasesLoader,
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

  @Query(() => [Case])
  @RequirePermission('case:read')
  cases(
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.casesService.getCases(resolvedTenantId, limit, offset);
  }

  @Query(() => Case)
  @RequirePermission('case:read')
  case(
    @Args('id') id: string, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.casesService.getCase(id, resolvedTenantId);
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
      return await this.casesService.createCase(input, resolvedTenantId, user.id);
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
      // NOTE: updateCaseStatus might need the tenant context to correctly find and update the case
      return await this.casesService.updateCaseStatus(input, resolvedTenantId, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to update case status');
    }
  }
}
