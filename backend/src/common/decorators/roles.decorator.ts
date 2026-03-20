import { SetMetadata } from '@nestjs/common';
import { Permission } from '../roles';

export const ROLES_KEY = 'roles';
export const PERMISSION_KEY = 'permission';

export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);
export const RequirePermission = (permission: Permission) => SetMetadata(PERMISSION_KEY, permission);
