import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ArchivesService } from '../../archives/archives.service';

@Injectable()
export class NotArchivedGuard implements CanActivate {
  constructor(private archivesService: ArchivesService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const ctx = GqlExecutionContext.create(context);
    const { req } = ctx.getContext();
    const args = ctx.getArgs();
    
    // We look for caseId in args, or use input.case_id or input.id if it's a case update
    const caseId = args.caseId || args.input?.case_id || (ctx.getInfo().parentType.name === 'Mutation' && ctx.getInfo().fieldName === 'updateCaseStatus' ? args.input?.id : null);

    if (caseId) {
      await this.archivesService.assertNotArchived(caseId, req.user.tenant_id);
    }

    return true;
  }
}
