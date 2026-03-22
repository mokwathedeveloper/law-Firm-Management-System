import { Injectable } from '@nestjs/common';
import { CasesRepository } from './cases.repository';
import { ActivitiesService } from '../common/activities.service';
import { CreateCaseInput, UpdateCaseStatusInput } from './cases.dto';

@Injectable()
export class CasesService {
  constructor(
    private repo: CasesRepository,
    private activities: ActivitiesService,
  ) {}

  getCases(tenantId: string | undefined, limit = 50, offset = 0) { 
    return this.repo.findAll(tenantId, limit, offset); 
  }
  getCase(id: string, tenantId: string | undefined) { return this.repo.findById(id, tenantId); }

  async createCase(input: CreateCaseInput, tenantId: string, userId: string) {
    const c = await this.repo.create(input, tenantId);
    await this.activities.log(tenantId, userId, 'case.created', 'case', c.id, c.id, { title: c.title });
    return c;
  }

  async updateCaseStatus(input: UpdateCaseStatusInput, tenantId: string | undefined, userId: string) {
    const c = await this.repo.updateStatus(input, tenantId);
    await this.activities.log(c.tenant_id, userId, 'case.status_changed', 'case', c.id, c.id, { status: input.status });
    return c;
  }
}
