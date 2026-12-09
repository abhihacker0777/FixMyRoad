import { redirect } from 'next/navigation';
import { ADMIN_ROLES, requireStaffUser } from '@/lib/supabase/authorization';

export default async function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const { error } = await requireStaffUser(ADMIN_ROLES);
  if (error === 'Authentication required' || error === 'Staff authorization required') {
    redirect('/auth/login');
  }
  return <div className="container py-4">{children}</div>;
}
