import { Injectable } from '@nestjs/common';
import { CasesRepository } from '../cases.repository';
import { ActivitiesService } from '../../common/activities.service';
import { CreateCaseInput } from '../cases.dto';

@Injectable()
export class CreateCaseUseCase {
  constructor(
    private repo: CasesRepository,
    private activities: ActivitiesService,
  ) {}

  async execute(input: CreateCaseInput, tenantId: string, userId: string) {
    const c = await this.repo.create(input, tenantId);
    
    // Asynchronous logging (ActivitiesService handles the event emission)
    await this.activities.log(
      tenantId, 
      userId, 
      'case.created', 
      'case', 
      c.id, 
      c.id, 
      { title: c.title }
    );
    
    return c;
  }
}
