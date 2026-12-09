import { getDevComplaint } from '@/lib/complaints';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { jsonWithRequestId, requestId } from '@/lib/request-context';

export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const reqId = requestId(request);
  const { code } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const record = getDevComplaint(code);
    if (!record) return jsonWithRequestId({ error: 'Complaint not found' }, reqId, { status: 404 });
    return jsonWithRequestId({ complaint: record }, reqId);
  }

  const { data, error } = await supabase
    .from('complaints')
    .select(
      'id, complaint_code, address, category, severity, status, sla_deadline, created_at, updated_at'
    )
    .eq('complaint_code', code.toUpperCase())
    .is('deleted_at', null)
    .maybeSingle();

  if (error || !data) {
    return jsonWithRequestId({ error: 'Complaint not found' }, reqId, { status: 404 });
  }
  return jsonWithRequestId({ complaint: data }, reqId);
}
