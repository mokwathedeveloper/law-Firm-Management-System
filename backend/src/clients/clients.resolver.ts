import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards, BadRequestException } from '@nestjs/common';
import { ClientsService } from './clients.service';
import { Client } from './client.entity';
import { CreateClientInput } from './clients.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.type';

@Resolver(() => Client)
@UseGuards(GqlAuthGuard, RolesGuard)
export class ClientsResolver {
  constructor(private clientsService: ClientsService) {}

  @Query(() => [Client])
  @Roles('admin', 'lawyer', 'paralegal')
  clients(@CurrentUser() user: User) {
    return this.clientsService.getClients(user.tenant_id);
  }

  @Mutation(() => Client)
  @Roles('admin', 'lawyer')
  async createClient(@Args('input') input: CreateClientInput, @CurrentUser() user: User) {
    try {
      return await this.clientsService.createClient(input, user.tenant_id, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to create client');
    }
  }
}
