import { NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { verifyImageMagicBytes } from '@/lib/image';
import { scanFileForMalware } from '@/lib/malware';
import { allowRequest } from '@/lib/rate-limit';
import { jsonWithRequestId, requestId } from '@/lib/request-context';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function POST(request: Request) {
  const reqId = requestId(request);
  const origin = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!(await allowRequest(`blur:${origin}`, 10))) {
    return jsonWithRequestId({ error: 'Too many requests' }, reqId, { status: 429 });
  }

  if (!env.AI_SERVICE_URL) {
    return jsonWithRequestId({ error: 'AI privacy service is not configured' }, reqId, {
      status: 503
    });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get('image');
  if (!(file instanceof File) || !ALLOWED_TYPES.has(file.type) || file.size > 10 * 1024 * 1024) {
    return jsonWithRequestId({ error: 'Invalid image payload' }, reqId, { status: 400 });
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!verifyImageMagicBytes(bytes, file.type as 'image/jpeg' | 'image/png' | 'image/webp')) {
    return jsonWithRequestId({ error: 'Image failed signature validation' }, reqId, {
      status: 400
    });
  }
  const scan = await scanFileForMalware(bytes);
  if (!scan.clean) {
    return jsonWithRequestId({ error: scan.reason ?? 'Malware detected' }, reqId, { status: 400 });
  }

  const upstreamForm = new FormData();
  upstreamForm.append('file', new Blob([bytes], { type: file.type }), file.name);
  const response = await fetch(`${env.AI_SERVICE_URL}/blur-privacy`, {
    method: 'POST',
    body: upstreamForm,
    signal: AbortSignal.timeout(30_000)
  });
  if (!response.ok) {
    return jsonWithRequestId({ error: 'Privacy blur service failed' }, reqId, { status: 502 });
  }

  const blurred = await response.arrayBuffer();
  return new NextResponse(blurred, {
    status: 200,
    headers: {
      'content-type': 'image/jpeg',
      'x-request-id': reqId,
      'x-faces-blurred': response.headers.get('x-faces-blurred') ?? '0',
      'x-plates-blurred': response.headers.get('x-plates-blurred') ?? '0'
    }
  });
}
