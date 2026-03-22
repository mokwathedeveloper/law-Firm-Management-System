import { Resolver, Query, Mutation, Args, ID } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
import { TenantsService } from './tenants.service';
import { Tenant } from './tenant.entity';
import { CreateTenantInput } from './tenants.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequirePermission } from '../common/decorators/roles.decorator';

@Resolver(() => Tenant)
@UseGuards(GqlAuthGuard, RolesGuard)
export class TenantsResolver {
  constructor(private tenantsService: TenantsService) {}

  @Query(() => [Tenant])
  @RequirePermission('tenant:read')
  async tenants(): Promise<Tenant[]> {
    return this.tenantsService.findAll();
  }

  @Mutation(() => Tenant)
  @RequirePermission('tenant:manage')
  async createTenant(@Args('input') input: CreateTenantInput): Promise<Tenant> {
    return this.tenantsService.create(input);
  }

  @Mutation(() => Tenant)
  @RequirePermission('tenant:manage')
  async activateTenant(@Args('id', { type: () => ID }) id: string): Promise<Tenant> {
    return this.tenantsService.activate(id);
  }
}
