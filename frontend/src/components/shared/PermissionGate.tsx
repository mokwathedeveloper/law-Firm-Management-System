'use client';
import { useCurrentUser } from '@/hooks/useCurrentUser';

interface Props {
  permission: string;
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

/**
 * Renders children only if the current user has the required permission.
 * Usage: <PermissionGate permission="case:create"><NewCaseButton /></PermissionGate>
 */
export function PermissionGate({ permission, children, fallback = null }: Props) {
  const { can, loading } = useCurrentUser();
  if (loading) return null;
  return can(permission) ? <>{children}</> : <>{fallback}</>;
}
