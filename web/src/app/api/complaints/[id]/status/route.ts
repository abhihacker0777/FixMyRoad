import { complaintStatusUpdateSchema } from '@/lib/complaints';
import { requireStaffUser } from '@/lib/supabase/authorization';
import { jsonWithRequestId, logEvent, requestId } from '@/lib/request-context';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const reqId = requestId(request);
  const { id } = await params;
  const parsed = complaintStatusUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonWithRequestId({ error: 'Invalid status update' }, reqId, { status: 400 });
  }

  const { supabase, user, error } = await requireStaffUser();
  if (error || !supabase || !user) {
    return jsonWithRequestId({ error: error ?? 'Unauthorized' }, reqId, {
      status:
        error === 'Supabase is not configured'
          ? 503
          : error === 'Authentication required'
            ? 401
            : 403
    });
  }

  const nowIso = new Date().toISOString();
  const { data, error: updateError } = await supabase
    .from('complaints')
    .update({
      status: parsed.data.status,
      resolution_remarks: parsed.data.resolutionRemarks ?? null,
      resolution_photo_path: parsed.data.resolutionPhotoPath ?? null,
      resolved_at: parsed.data.status === 'RESOLVED' ? nowIso : null,
      updated_at: nowIso
    })
    .eq('id', id)
    .is('deleted_at', null)
    .select('id, status, updated_at, resolution_photo_path, resolution_remarks, resolved_at')
    .single();

  if (updateError || !data) {
    return jsonWithRequestId({ error: 'Complaint not found or update failed' }, reqId, {
      status: 404
    });
  }

  await supabase.from('audit_logs').insert({
    complaint_id: id,
    actor_id: user.id,
    action: 'STATUS_UPDATED',
    metadata: { status: parsed.data.status, reqId }
  });

  logEvent('complaints.status.updated', { reqId, complaintId: id, status: parsed.data.status });
  return jsonWithRequestId({ complaint: data }, reqId);
}
