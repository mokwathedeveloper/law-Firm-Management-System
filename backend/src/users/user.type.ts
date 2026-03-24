import { Role } from '../common/roles';

export interface User {
  id: string;
  tenant_id?: string; // undefined for super_admin
  email: string;
  full_name?: string;
  role: Role;
  avatar_url?: string;
  password_reset_required?: boolean;
}
