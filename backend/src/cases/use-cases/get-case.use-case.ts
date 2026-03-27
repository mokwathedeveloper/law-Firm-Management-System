import { Injectable } from '@nestjs/common';
import { CasesRepository } from '../cases.repository';

@Injectable()
export class GetCaseUseCase {
  constructor(private repo: CasesRepository) {}

  async execute(id: string, tenantId: string | undefined) {
    return this.repo.findById(id, tenantId);
  }
}
