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
    @CurrentUser() user: User,
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.documentsService.getCaseDocuments(caseId, resolvedTenantId, limit, offset);
  }

  @Query(() => [Document])
  @RequirePermission('document:read')
  tenantDocuments(
    @CurrentUser() user: User,
    @Args('limit', { nullable: true, defaultValue: 50 }) limit: number,
    @Args('offset', { nullable: true, defaultValue: 0 }) offset: number,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    return this.documentsService.getTenantDocuments(resolvedTenantId, limit, offset);
  }

  @Mutation(() => Document)
  @RequirePermission('document:upload')
  @UseGuards(NotArchivedGuard)
  async uploadDocument(
    @Args('input') input: UploadDocumentInput, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    if (!resolvedTenantId) throw new BadRequestException('super_admin must provide a tenantId context to upload documents');
    try {
      return await this.documentsService.uploadDocument(input, resolvedTenantId, user.id);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to upload document');
    }
  }

  @Query(() => SignedUrl)
  @RequirePermission('document:read')
  async documentSignedUrl(
    @Args('documentId') documentId: string, 
    @CurrentUser() user: User,
    @Args('tenantId', { nullable: true }) tenantId?: string,
  ) {
    const resolvedTenantId = user.tenant_id ?? tenantId;
    try {
      return await this.documentsService.getSignedUrl(documentId, resolvedTenantId);
    } catch (e: any) {
      throw new BadRequestException(e.message ?? 'Failed to generate signed URL');
    }
  }
}
