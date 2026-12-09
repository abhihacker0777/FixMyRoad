import { createSupabaseServerClient } from './server';

export const STAFF_ROLES = new Set(['OFFICER', 'ADMIN', 'SUPER_ADMIN']);
export const ADMIN_ROLES = new Set(['ADMIN', 'SUPER_ADMIN']);

export function isStaffRole(role: string | null | undefined): boolean {
  return Boolean(role && STAFF_ROLES.has(role));
}

export function isAdminRole(role: string | null | undefined): boolean {
  return Boolean(role && ADMIN_ROLES.has(role));
}

export async function requireStaffUser(allowedRoles: Set<string> = STAFF_ROLES) {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { supabase: null, user: null, role: null, error: 'Supabase is not configured' as const };
  }
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    return { supabase, user: null, role: null, error: 'Authentication required' as const };
  }
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();
  if (profileError) {
    return {
      supabase,
      user: null,
      role: null,
      error: 'Could not verify staff authorization' as const
    };
  }
  const role = (profile?.role as string | undefined) ?? 'CITIZEN';
  if (!allowedRoles.has(role)) {
    return {
      supabase,
      user: null,
      role,
      error: 'Staff authorization required' as const
    };
  }
  return { supabase, user, role, error: null };
}
