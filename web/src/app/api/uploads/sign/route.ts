import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { allowRequest } from '@/lib/rate-limit';
import { jsonWithRequestId, logEvent, requestId } from '@/lib/request-context';

const uploadSchema = z.object({
  filename: z
    .string()
    .trim()
    .min(1)
    .max(120)
    .regex(/^[a-zA-Z0-9._-]+$/),
  contentType: z.enum(['image/jpeg', 'image/png', 'image/webp']),
  size: z
    .number()
    .int()
    .positive()
    .max(10 * 1024 * 1024)
});

export async function POST(request: Request) {
  const reqId = requestId(request);
  const origin = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!(await allowRequest(`upload:${origin}`, 10))) {
    return jsonWithRequestId({ error: 'Too many requests' }, reqId, { status: 429 });
  }

  const parsed = uploadSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return jsonWithRequestId({ error: 'Invalid image upload' }, reqId, { status: 400 });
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

  const safeName = `${user.id}/${crypto.randomUUID()}-${parsed.data.filename}`;
  const { data, error } = await supabase.storage
    .from('complaint-originals')
    .createSignedUploadUrl(safeName);

  if (error || !data) {
    logEvent('uploads.sign.error', { reqId, error: error?.message });
    return jsonWithRequestId({ error: 'Could not prepare image upload' }, reqId, { status: 500 });
  }
  return jsonWithRequestId({ path: safeName, token: data.token, signedUrl: data.signedUrl }, reqId);
}
