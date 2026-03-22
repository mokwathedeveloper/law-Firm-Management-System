import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards, BadRequestException } from '@nestjs/common';
import { ClientsService } from './clients.service';
import { Client } from './client.entity';
import { CreateClientInput } from './clients.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequirePermission } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.type';

@Resolver(() => Client)
@UseGuards(GqlAuthGuard, RolesGuard)
export class ClientsResolver {
  constructor(private clientsService: ClientsService) {}

  @Query(() => [Client])
  @RequirePermission('client:read')
  clients(
    @CurrentUser() user: User,
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.clientsService.getClients(resolvedTenantId, limit, offset);
  }

  @Mutation(() => Client)
  @RequirePermission('client:create')
  async createClient(
    @Args('input') input: CreateClientInput, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    if (!resolvedTenantId) throw new BadRequestException('super_admin must provide a tenantId context to create clients');
    try {
      return await this.clientsService.createClient(input, resolvedTenantId, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to create client');
    }
  }
}
