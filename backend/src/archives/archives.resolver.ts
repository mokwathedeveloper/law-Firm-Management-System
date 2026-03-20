import { Resolver, Query, Mutation, Args, ResolveField, Parent } from '@nestjs/graphql';
import { UseGuards } from '@nestjs/common';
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
  archivedCases(@CurrentUser() user: User) {
    return this.archivesService.getArchivedCases(user.tenant_id);
  }

  @Mutation(() => Archive)
  @RequirePermission('case:archive')
  archiveCase(@Args('input') input: ArchiveCaseInput, @CurrentUser() user: User) {
    return this.archivesService.archiveCase(input, user.tenant_id, user.id);
  }

  @ResolveField(() => Case, { nullable: true })
  async case(@Parent() archive: Archive) {
    if (archive.entity_type !== 'case') return null;
    return this.casesService.getCase(archive.entity_id, archive.tenant_id);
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
