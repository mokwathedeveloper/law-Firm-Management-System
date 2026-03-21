import { redirect } from 'next/navigation';

export default function RegisterPage() {
  // Public signup is disabled. Users must be onboarded by an administrator.
  redirect('/login');
}
