import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { GqlExecutionContext } from '@nestjs/graphql';
import { ROLES_KEY, PERMISSION_KEY } from '../decorators/roles.decorator';
import { hasPermission, Permission, Role } from '../roles';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const { req } = GqlExecutionContext.create(context).getContext();
    const userRole: Role = req.user?.role;

    // Check permission-based access (preferred — uses matrix)
    const permission = this.reflector.getAllAndOverride<Permission>(PERMISSION_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (permission) {
      if (!userRole || !hasPermission(userRole, permission)) {
        throw new ForbiddenException(`Role '${userRole ?? 'unknown'}' cannot perform '${permission}'`);
      }
      return true;
    }

    // Fallback: explicit role list
    const roles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!roles?.length) return true;
    if (!userRole || !roles.includes(userRole)) {
      throw new ForbiddenException(`Role '${userRole ?? 'unknown'}' is not authorized`);
    }
    return true;
  }
}
