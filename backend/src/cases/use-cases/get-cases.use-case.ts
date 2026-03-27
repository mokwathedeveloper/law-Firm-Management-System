import { Injectable } from '@nestjs/common';
import { CasesRepository } from '../cases.repository';
import { PaginatedCases } from '../cases.dto';

@Injectable()
export class GetCasesUseCase {
  constructor(private repo: CasesRepository) {}

  async execute(tenantId: string | undefined, limit = 50, offset = 0): Promise<PaginatedCases> {
    return this.repo.findAll(tenantId, limit, offset);
  }
}
