export class ActivityLoggedEvent {
  constructor(
    public readonly tenantId: string,
    public readonly userId: string,
    public readonly action: string,
    public readonly entityType: string,
    public readonly entityId: string,
    public readonly caseId?: string,
    public readonly metadata?: Record<string, unknown>,
  ) {}
}
