import { createSupabaseServerClient } from '@/lib/supabase/server';
import { jsonWithRequestId, requestId } from '@/lib/request-context';

export async function GET(request: Request, { params }: { params: Promise<{ code: string }> }) {
  const reqId = requestId(request);
  const { code } = await params;
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return jsonWithRequestId({ complaint: null, logs: [] }, reqId);
  }

  const { data: complaint } = await supabase
    .from('complaints')
    .select('id, complaint_code, address, category, severity, status, created_at, updated_at')
    .eq('complaint_code', code.toUpperCase())
    .is('deleted_at', null)
    .maybeSingle();

  if (!complaint) {
    return jsonWithRequestId({ error: 'Complaint not found' }, reqId, { status: 404 });
  }

  const { data: logs } = await supabase
    .from('audit_logs')
    .select('id, action, metadata, created_at')
    .eq('complaint_id', complaint.id)
    .order('created_at', { ascending: true });

  return jsonWithRequestId({ complaint, logs: logs ?? [] }, reqId);
}
