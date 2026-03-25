import { ExecutionContext, UnauthorizedException } from '@nestjs/common';
import { GqlAuthGuard } from '../../../common/guards/gql-auth.guard';
import { buildSupabaseMock, USER_LAWYER, TENANT_A } from '../../mocks/factories';

function buildContext(token?: string) {
  return {
    getType: () => 'graphql',
    getHandler: () => ({}),
    getClass: () => ({}),
    getArgs: () => [null, null, {
      req: { headers: { authorization: token ? `Bearer ${token}` : undefined }, user: null },
    }, null],
  } as unknown as ExecutionContext;
}

describe('GqlAuthGuard', () => {
  let guard: GqlAuthGuard;
  let supabase: ReturnType<typeof buildSupabaseMock>;

  beforeEach(() => {
    supabase = buildSupabaseMock();
    guard = new GqlAuthGuard(supabase as any, {} as any);
  });

  it('throws UnauthorizedException when no token', async () => {
    await expect(guard.canActivate(buildContext())).rejects.toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException when supabase returns no user', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: null }, error: null });
    await expect(guard.canActivate(buildContext('bad-token'))).rejects.toThrow(UnauthorizedException);
  });

  it('throws UnauthorizedException when profile not found', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
    supabase._chain.single.mockResolvedValue({ data: null, error: { message: 'not found' } });
    await expect(guard.canActivate(buildContext('valid-token'))).rejects.toThrow('User profile not found');
  });

  it('throws UnauthorizedException when profile has no tenant_id', async () => {
    supabase.auth.getUser.mockResolvedValue({ data: { user: { id: 'u1' } }, error: null });
    supabase._chain.single.mockResolvedValue({ data: { id: 'u1', tenant_id: null }, error: null });
    await expect(guard.canActivate(buildContext('valid-token'))).rejects.toThrow('User has no tenant assigned');
  });

  it('attaches user to request when valid', async () => {
    const mockUser = { id: USER_LAWYER.id };
    supabase.auth.getUser.mockResolvedValue({ data: { user: mockUser }, error: null });
    supabase._chain.single.mockResolvedValue({ 
      data: { ...USER_LAWYER, tenant_id: TENANT_A, tenant: { status: 'active' } }, 
      error: null 
    });

    const ctx = buildContext('valid-token');
    const result = await guard.canActivate(ctx);
    expect(result).toBe(true);
  });
});
