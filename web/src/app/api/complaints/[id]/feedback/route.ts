import { feedbackSchema } from '@/lib/complaints';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { jsonWithRequestId, requestId } from '@/lib/request-context';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const reqId = requestId(request);
  const { id } = await params;
  const parsed = feedbackSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonWithRequestId({ error: 'Invalid feedback payload' }, reqId, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return jsonWithRequestId({ error: 'Supabase is not configured' }, reqId, { status: 503 });
  }
  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    return jsonWithRequestId({ error: 'Authentication required' }, reqId, { status: 401 });
  }

  const { data: complaint } = await supabase
    .from('complaints')
    .select('id, status')
    .eq('id', id)
    .eq('user_id', user.id)
    .is('deleted_at', null)
    .maybeSingle();

  if (!complaint) {
    return jsonWithRequestId({ error: 'Complaint not found' }, reqId, { status: 404 });
  }

  const { error } = await supabase.from('complaint_feedback').insert({
    complaint_id: id,
    user_id: user.id,
    rating: parsed.data.rating,
    comment: parsed.data.comment ?? null
  });

  if (error) {
    return jsonWithRequestId({ error: 'Could not save feedback' }, reqId, { status: 500 });
  }
  return jsonWithRequestId({ ok: true }, reqId, { status: 201 });
}
