import { Resolver, Query, Mutation, Args, ResolveField, Parent } from '@nestjs/graphql';
import { UseGuards, BadRequestException } from '@nestjs/common';
import { ArchivesService } from './archives.service';
import { Archive } from './archive.entity';
import { ArchiveCaseInput } from './archives.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { RequirePermission } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.type';
import { Case } from '../cases/case.entity';
import { CasesService } from '../cases/cases.service';

@Resolver(() => Archive)
@UseGuards(GqlAuthGuard, RolesGuard)
export class ArchivesResolver {
  constructor(
    private archivesService: ArchivesService,
    private casesService: CasesService,
  ) {}

  @Query(() => [Archive])
  @RequirePermission('archive:read')
  archivedCases(
    @CurrentUser() user: User,
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.archivesService.getArchivedCases(resolvedTenantId, limit, offset);
  }

  @Mutation(() => Archive)
  @RequirePermission('case:archive')
  archiveCase(
    @Args('input') input: ArchiveCaseInput, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    if (!resolvedTenantId) throw new BadRequestException('super_admin must provide a tenantId context to archive cases');
    return this.archivesService.archiveCase(input, resolvedTenantId, user.id);
  }

  @ResolveField(() => String)
  archived_at(@Parent() archive: Archive) {
    return archive.created_at;
  }

  @ResolveField(() => String)
  case_id(@Parent() archive: Archive) {
    return archive.entity_id;
  }
}
