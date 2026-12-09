import { redirect } from 'next/navigation';
import { requireStaffUser } from '@/lib/supabase/authorization';

export default async function AuthorityLayout({
  children
}: Readonly<{ children: React.ReactNode }>) {
  const { error } = await requireStaffUser();
  if (error === 'Authentication required' || error === 'Staff authorization required') {
    redirect('/auth/login');
  }
  return <div className="container py-4">{children}</div>;
}
