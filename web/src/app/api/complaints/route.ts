import {
  complaintInputSchema,
  listDevComplaints,
  saveDevComplaint,
  computeSlaDeadline,
  generateComplaintCode
} from '@/lib/complaints';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { allowRequest } from '@/lib/rate-limit';
import { enqueueSlaCheck } from '@/lib/queue';
import { jsonWithRequestId, logEvent, requestId } from '@/lib/request-context';
import { verifyTurnstileToken } from '@/lib/turnstile';

export async function GET(request: Request) {
  const reqId = requestId(request);
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return jsonWithRequestId({ complaints: listDevComplaints() }, reqId);
  }
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    return jsonWithRequestId({ error: 'Authentication required' }, reqId, { status: 401 });
  }
  const { data, error } = await supabase
    .from('complaints')
    .select('id, complaint_code, category, severity, status, address, sla_deadline, created_at')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(100);
  if (error) {
    logEvent('complaints.list.error', { reqId, error: error.message });
    return jsonWithRequestId({ error: 'Could not load complaints' }, reqId, { status: 500 });
  }
  return jsonWithRequestId({ complaints: data ?? [] }, reqId);
}

export async function POST(request: Request) {
  const reqId = requestId(request);
  const origin = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!(await allowRequest(`complaint:${origin}`, 20))) {
    return jsonWithRequestId({ error: 'Too many requests' }, reqId, { status: 429 });
  }

  const parsed = complaintInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonWithRequestId(
      { error: 'Invalid complaint details', issues: parsed.error.flatten().fieldErrors },
      reqId,
      { status: 400 }
    );
  }

  if (!(await verifyTurnstileToken(parsed.data.turnstileToken, origin))) {
    return jsonWithRequestId({ error: 'Verification challenge failed' }, reqId, { status: 403 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    if (process.env.NODE_ENV === 'production') {
      return jsonWithRequestId({ error: 'Database is not configured' }, reqId, { status: 503 });
    }
    const devRecord = saveDevComplaint(parsed.data);
    logEvent('complaints.create.dev', { reqId, complaintCode: devRecord.complaintCode });
    return jsonWithRequestId({ complaint: devRecord }, reqId, { status: 201 });
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    return jsonWithRequestId({ error: 'Authentication required' }, reqId, { status: 401 });
  }

  const complaintCode = generateComplaintCode();
  const slaDeadline = computeSlaDeadline(parsed.data.severity);
  const { data, error } = await supabase
    .from('complaints')
    .insert({
      complaint_code: complaintCode,
      user_id: user.id,
      category: parsed.data.category,
      severity: parsed.data.severity,
      address: parsed.data.address,
      description: parsed.data.description,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      photo_path: parsed.data.photoPath || null,
      sla_deadline: slaDeadline
    })
    .select('id, complaint_code, status, severity, sla_deadline, created_at')
    .single();

  if (error || !data) {
    logEvent('complaints.create.error', { reqId, error: error?.message });
    return jsonWithRequestId({ error: 'Could not save complaint' }, reqId, { status: 500 });
  }

  await supabase.from('audit_logs').insert({
    complaint_id: data.id,
    actor_id: user.id,
    action: 'COMPLAINT_CREATED',
    metadata: { complaintCode, severity: parsed.data.severity, reqId }
  });

  await enqueueSlaCheck({
    complaintId: data.id,
    complaintCode,
    deadline: slaDeadline
  }).catch(() => false);

  logEvent('complaints.create.success', { reqId, complaintCode });
  return jsonWithRequestId({ complaint: data }, reqId, { status: 201 });
}
