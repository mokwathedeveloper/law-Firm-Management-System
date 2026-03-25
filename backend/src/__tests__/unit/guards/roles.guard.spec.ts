import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { USER_ADMIN, USER_LAWYER, USER_PARALEGAL, USER_CLIENT } from '../../mocks/factories';

function buildContext(user: any, handlerRoles?: string[]) {
  const reflector = { 
    getAllAndOverride: jest.fn((key: string) => {
      if (key === 'roles') return handlerRoles;
      return undefined;
    }) 
  } as unknown as Reflector;
  const guard = new RolesGuard(reflector);
  const ctx = {
    getHandler: () => ({}),
    getClass: () => ({}),
    getArgs: () => [null, null, { req: { user } }, null],
    getType: () => 'graphql',
  } as unknown as ExecutionContext;
  return { guard, ctx };
}

describe('RolesGuard', () => {
  it('allows access when no roles required', () => {
    const { guard, ctx } = buildContext(USER_CLIENT, undefined);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('allows admin to access admin+lawyer route', () => {
    const { guard, ctx } = buildContext(USER_ADMIN, ['admin', 'lawyer']);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('allows lawyer to access lawyer route', () => {
    const { guard, ctx } = buildContext(USER_LAWYER, ['admin', 'lawyer']);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('allows paralegal to access paralegal route', () => {
    const { guard, ctx } = buildContext(USER_PARALEGAL, ['admin', 'lawyer', 'paralegal']);
    expect(guard.canActivate(ctx)).toBe(true);
  });

  it('blocks client from lawyer-only route', () => {
    const { guard, ctx } = buildContext(USER_CLIENT, ['admin', 'lawyer']);
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('blocks paralegal from admin-only route', () => {
    const { guard, ctx } = buildContext(USER_PARALEGAL, ['admin']);
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });

  it('blocks unauthenticated user (no user on req)', () => {
    const { guard, ctx } = buildContext(null, ['admin', 'lawyer']);
    expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException);
  });
});
