import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { isStaffRole } from '@/lib/supabase/authorization';
import { jsonWithRequestId, requestId } from '@/lib/request-context';

const readSchema = z.object({
  bucket: z.enum([
    'complaint-originals',
    'complaint-blurred',
    'complaint-resolutions',
    'user-avatars',
    'exported-reports'
  ]),
  path: z.string().trim().min(3).max(260)
});

export async function POST(request: Request) {
  const reqId = requestId(request);
  const parsed = readSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonWithRequestId({ error: 'Invalid storage object request' }, reqId, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return jsonWithRequestId({ error: 'Storage is not configured yet' }, reqId, { status: 503 });
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    return jsonWithRequestId({ error: 'Authentication required' }, reqId, { status: 401 });
  }

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .maybeSingle();

  const isOwner = parsed.data.path.startsWith(`${user.id}/`);
  if (!isOwner && !isStaffRole(profile?.role as string | undefined)) {
    return jsonWithRequestId({ error: 'Forbidden' }, reqId, { status: 403 });
  }

  const { data, error } = await supabase.storage
    .from(parsed.data.bucket)
    .createSignedUrl(parsed.data.path, 60);

  if (error || !data) {
    return jsonWithRequestId({ error: 'Could not create signed URL' }, reqId, { status: 500 });
  }
  return jsonWithRequestId({ signedUrl: data.signedUrl }, reqId);
}
