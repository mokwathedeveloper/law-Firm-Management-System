import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { UseGuards, BadRequestException } from '@nestjs/common';
import { DocumentsService } from './documents.service';
import { Document, SignedUrl } from './document.entity';
import { UploadDocumentInput } from './documents.dto';
import { GqlAuthGuard } from '../common/guards/gql-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { NotArchivedGuard } from '../common/guards/not-archived.guard';
import { RequirePermission } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/user.type';

@Resolver(() => Document)
@UseGuards(GqlAuthGuard, RolesGuard)
export class DocumentsResolver {
  constructor(private documentsService: DocumentsService) {}

  @Query(() => [Document])
  @RequirePermission('document:read')
  caseDocuments(
    @Args('caseId') caseId: string,
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @CurrentUser() user: User
  ) {
    return this.documentsService.getCaseDocuments(caseId, user.tenant_id, limit, offset);
  }

  @Query(() => [Document])
  @RequirePermission('document:read')
  tenantDocuments(@CurrentUser() user: User) {
    return this.documentsService.getTenantDocuments(user.tenant_id);
  }

  @Mutation(() => Document)
  @RequirePermission('document:upload')
  @UseGuards(NotArchivedGuard)
  async uploadDocument(@Args('input') input: UploadDocumentInput, @CurrentUser() user: User) {
    try {
      return await this.documentsService.uploadDocument(input, user.tenant_id, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to upload document');
    }
  }

  @Query(() => SignedUrl)
  @RequirePermission('document:read')
  async documentSignedUrl(@Args('documentId') documentId: string, @CurrentUser() user: User) {
    try {
      return await this.documentsService.getSignedUrl(documentId, user.tenant_id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to generate signed URL');
    }
  }
}
