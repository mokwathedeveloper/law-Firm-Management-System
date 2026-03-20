import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from '../../../common/guards/roles.guard';
import { GqlAuthGuard } from '../../../common/guards/gql-auth.guard';
import { PERMISSION_KEY } from '../../../common/decorators/roles.decorator';
import { hasPermission, Permission } from '../../../common/roles';
import {
  buildSupabaseMock,
  USER_ADMIN, USER_LAWYER, USER_PARALEGAL,
  USER_CLERK, USER_SECRETARY, USER_PROCESS_SERVER, USER_CLIENT,
  TENANT_A,
} from '../../mocks/factories';

function permCtx(user: any, permission: Permission) {
  const reflector = {
    getAllAndOverride: jest.fn().mockImplementation((key: string) =>
      key === PERMISSION_KEY ? permission : undefined,
    ),
  } as unknown as Reflector;
  const guard = new RolesGuard(reflector);
  const ctx = {
    getHandler: () => ({}), getClass: () => ({}), getType: () => 'graphql',
    getArgs: () => [null, null, { req: { user } }, null],
  } as any;
  return { guard, ctx };
}

describe('Security: Full RBAC — All 7 Roles', () => {

  // ── case:create ─────────────────────────────────────────────────────────────
  describe('case:create', () => {
    it('admin ✓', () => { const { guard, ctx } = permCtx(USER_ADMIN, 'case:create'); expect(guard.canActivate(ctx)).toBe(true); });
    it('lawyer ✓', () => { const { guard, ctx } = permCtx(USER_LAWYER, 'case:create'); expect(guard.canActivate(ctx)).toBe(true); });
    it('paralegal ✗', () => { const { guard, ctx } = permCtx(USER_PARALEGAL, 'case:create'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('clerk ✗', () => { const { guard, ctx } = permCtx(USER_CLERK, 'case:create'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('secretary ✗', () => { const { guard, ctx } = permCtx(USER_SECRETARY, 'case:create'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('process_server ✗', () => { const { guard, ctx } = permCtx(USER_PROCESS_SERVER, 'case:create'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('client ✗', () => { const { guard, ctx } = permCtx(USER_CLIENT, 'case:create'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
  });

  // ── case:update_status (clerk CAN) ──────────────────────────────────────────
  describe('case:update_status', () => {
    it('admin ✓', () => { const { guard, ctx } = permCtx(USER_ADMIN, 'case:update_status'); expect(guard.canActivate(ctx)).toBe(true); });
    it('lawyer ✓', () => { const { guard, ctx } = permCtx(USER_LAWYER, 'case:update_status'); expect(guard.canActivate(ctx)).toBe(true); });
    it('clerk ✓ (handles court filings)', () => { const { guard, ctx } = permCtx(USER_CLERK, 'case:update_status'); expect(guard.canActivate(ctx)).toBe(true); });
    it('paralegal ✗', () => { const { guard, ctx } = permCtx(USER_PARALEGAL, 'case:update_status'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('secretary ✗', () => { const { guard, ctx } = permCtx(USER_SECRETARY, 'case:update_status'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('process_server ✗', () => { const { guard, ctx } = permCtx(USER_PROCESS_SERVER, 'case:update_status'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('client ✗', () => { const { guard, ctx } = permCtx(USER_CLIENT, 'case:update_status'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
  });

  // ── hearing:create (secretary CAN) ──────────────────────────────────────────
  describe('hearing:create', () => {
    it('admin ✓', () => { const { guard, ctx } = permCtx(USER_ADMIN, 'hearing:create'); expect(guard.canActivate(ctx)).toBe(true); });
    it('lawyer ✓', () => { const { guard, ctx } = permCtx(USER_LAWYER, 'hearing:create'); expect(guard.canActivate(ctx)).toBe(true); });
    it('secretary ✓ (manages calendar)', () => { const { guard, ctx } = permCtx(USER_SECRETARY, 'hearing:create'); expect(guard.canActivate(ctx)).toBe(true); });
    it('paralegal ✗', () => { const { guard, ctx } = permCtx(USER_PARALEGAL, 'hearing:create'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('clerk ✗', () => { const { guard, ctx } = permCtx(USER_CLERK, 'hearing:create'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('process_server ✗', () => { const { guard, ctx } = permCtx(USER_PROCESS_SERVER, 'hearing:create'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('client ✗', () => { const { guard, ctx } = permCtx(USER_CLIENT, 'hearing:create'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
  });

  // ── document:upload (process_server CAN — proof of service) ─────────────────
  describe('document:upload', () => {
    it('admin ✓', () => { const { guard, ctx } = permCtx(USER_ADMIN, 'document:upload'); expect(guard.canActivate(ctx)).toBe(true); });
    it('lawyer ✓', () => { const { guard, ctx } = permCtx(USER_LAWYER, 'document:upload'); expect(guard.canActivate(ctx)).toBe(true); });
    it('clerk ✓ (court filing docs)', () => { const { guard, ctx } = permCtx(USER_CLERK, 'document:upload'); expect(guard.canActivate(ctx)).toBe(true); });
    it('process_server ✓ (proof of service)', () => { const { guard, ctx } = permCtx(USER_PROCESS_SERVER, 'document:upload'); expect(guard.canActivate(ctx)).toBe(true); });
    it('secretary ✗', () => { const { guard, ctx } = permCtx(USER_SECRETARY, 'document:upload'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('client ✗', () => { const { guard, ctx } = permCtx(USER_CLIENT, 'document:upload'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
  });

  // ── document:delete (admin + lawyer only) ────────────────────────────────────
  describe('document:delete', () => {
    it('admin ✓', () => { const { guard, ctx } = permCtx(USER_ADMIN, 'document:delete'); expect(guard.canActivate(ctx)).toBe(true); });
    it('lawyer ✓', () => { const { guard, ctx } = permCtx(USER_LAWYER, 'document:delete'); expect(guard.canActivate(ctx)).toBe(true); });
    it('clerk ✗', () => { const { guard, ctx } = permCtx(USER_CLERK, 'document:delete'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('process_server ✗', () => { const { guard, ctx } = permCtx(USER_PROCESS_SERVER, 'document:delete'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('secretary ✗', () => { const { guard, ctx } = permCtx(USER_SECRETARY, 'document:delete'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
  });

  // ── case:archive (admin + lawyer only) ──────────────────────────────────────
  describe('case:archive', () => {
    it('admin ✓', () => { const { guard, ctx } = permCtx(USER_ADMIN, 'case:archive'); expect(guard.canActivate(ctx)).toBe(true); });
    it('lawyer ✓', () => { const { guard, ctx } = permCtx(USER_LAWYER, 'case:archive'); expect(guard.canActivate(ctx)).toBe(true); });
    it('clerk ✗', () => { const { guard, ctx } = permCtx(USER_CLERK, 'case:archive'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('secretary ✗', () => { const { guard, ctx } = permCtx(USER_SECRETARY, 'case:archive'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('process_server ✗', () => { const { guard, ctx } = permCtx(USER_PROCESS_SERVER, 'case:archive'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('paralegal ✗', () => { const { guard, ctx } = permCtx(USER_PARALEGAL, 'case:archive'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
  });

  // ── team:manage (admin only) ─────────────────────────────────────────────────
  describe('team:manage', () => {
    it('admin ✓', () => { const { guard, ctx } = permCtx(USER_ADMIN, 'team:manage'); expect(guard.canActivate(ctx)).toBe(true); });
    it('lawyer ✗', () => { const { guard, ctx } = permCtx(USER_LAWYER, 'team:manage'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('clerk ✗', () => { const { guard, ctx } = permCtx(USER_CLERK, 'team:manage'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
  });

  // ── analytics:read (admin + lawyer only) ────────────────────────────────────
  describe('analytics:read', () => {
    it('admin ✓', () => { const { guard, ctx } = permCtx(USER_ADMIN, 'analytics:read'); expect(guard.canActivate(ctx)).toBe(true); });
    it('lawyer ✓', () => { const { guard, ctx } = permCtx(USER_LAWYER, 'analytics:read'); expect(guard.canActivate(ctx)).toBe(true); });
    it('clerk ✗', () => { const { guard, ctx } = permCtx(USER_CLERK, 'analytics:read'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('secretary ✗', () => { const { guard, ctx } = permCtx(USER_SECRETARY, 'analytics:read'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
    it('process_server ✗', () => { const { guard, ctx } = permCtx(USER_PROCESS_SERVER, 'analytics:read'); expect(() => guard.canActivate(ctx)).toThrow(ForbiddenException); });
  });

  // ── hasPermission utility ────────────────────────────────────────────────────
  describe('hasPermission() utility', () => {
    it('returns true for valid role+permission', () => {
      expect(hasPermission('clerk', 'case:update_status')).toBe(true);
      expect(hasPermission('secretary', 'hearing:create')).toBe(true);
      expect(hasPermission('process_server', 'document:upload')).toBe(true);
    });
    it('returns false for invalid role+permission', () => {
      expect(hasPermission('clerk', 'case:create')).toBe(false);
      expect(hasPermission('secretary', 'case:archive')).toBe(false);
      expect(hasPermission('process_server', 'analytics:read')).toBe(false);
      expect(hasPermission('client', 'document:upload')).toBe(false);
    });
  });
});
