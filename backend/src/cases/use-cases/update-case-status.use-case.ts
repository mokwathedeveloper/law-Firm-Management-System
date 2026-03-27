import { Injectable } from '@nestjs/common';
import { CasesRepository } from '../cases.repository';
import { ActivitiesService } from '../../common/activities.service';
import { UpdateCaseStatusInput } from '../cases.dto';

@Injectable()
export class UpdateCaseStatusUseCase {
  constructor(
    private repo: CasesRepository,
    private activities: ActivitiesService,
  ) {}

  async execute(input: UpdateCaseStatusInput, tenantId: string | undefined, userId: string) {
    const c = await this.repo.updateStatus(input, tenantId);
    
    // Async activity log
    await this.activities.log(
      c.tenant_id, 
      userId, 
      'case.status_changed', 
      'case', 
      c.id, 
      c.id, 
      { status: input.status }
    );
    
    return c;
  }
}
