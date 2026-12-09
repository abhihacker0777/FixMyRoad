import { requireStaffUser } from '@/lib/supabase/authorization';
import { jsonWithRequestId, requestId } from '@/lib/request-context';

export async function GET(request: Request) {
  const reqId = requestId(request);
  const { supabase, error } = await requireStaffUser();
  if (error || !supabase) {
    return jsonWithRequestId({ error: error ?? 'Unauthorized', escalations: [] }, reqId, {
      status:
        error === 'Supabase is not configured'
          ? 503
          : error === 'Authentication required'
            ? 401
            : 403
    });
  }

  const { data } = await supabase
    .from('complaints')
    .select('id, complaint_code, address, category, severity, status, sla_deadline, created_at')
    .is('deleted_at', null)
    .not('sla_deadline', 'is', null)
    .lt('sla_deadline', new Date().toISOString())
    .neq('status', 'RESOLVED')
    .order('sla_deadline', { ascending: true })
    .limit(100);

  return jsonWithRequestId({ escalations: data ?? [] }, reqId);
}
