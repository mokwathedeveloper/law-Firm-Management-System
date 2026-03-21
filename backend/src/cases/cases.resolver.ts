import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards, BadRequestException } from '@nestjs/common';
import { CasesService } from './cases.service';
import { Case } from './case.entity';
import { CreateCaseInput, UpdateCaseStatusInput } from './cases.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequirePermission } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.type';

@Resolver(() => Case)
@UseGuards(GqlAuthGuard, RolesGuard)
export class CasesResolver {
  constructor(private casesService: CasesService) {}

  @Query(() => [Case])
  @RequirePermission('case:read')
  cases(
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @CurrentUser() user: User
  ) {
    return this.casesService.getCases(user.tenant_id, limit, offset);
  }

  @Query(() => Case)
  @RequirePermission('case:read')
  case(@Args('id') id: string, @CurrentUser() user: User) {
    return this.casesService.getCase(id, user.tenant_id);
  }

  @Mutation(() => Case)
  @RequirePermission('case:create')
  async createCase(@Args('input') input: CreateCaseInput, @CurrentUser() user: User) {
    try {
      return await this.casesService.createCase(input, user.tenant_id, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to create case');
    }
  }

  @Mutation(() => Case)
  @RequirePermission('case:update_status')
  async updateCaseStatus(@Args('input') input: UpdateCaseStatusInput, @CurrentUser() user: User) {
    try {
      return await this.casesService.updateCaseStatus(input, user.tenant_id, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to update case status');
    }
  }
}
