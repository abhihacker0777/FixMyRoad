import { fileTypeFromBuffer } from 'file-type';
import { NextResponse } from 'next/server';
import { analyzeRoadImage } from '@/lib/gemini';
import { getRequestId, logger } from '@/lib/logger';
import { allowRequest } from '@/lib/rateLimit';
import { getSessionUser } from '@/lib/session';

const ALLOWED_IMAGE_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function POST(request: Request) {
  const reqId = getRequestId(request);
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!(await allowRequest(`ai:${user.id}:${ip}`, 10, 60))) {
    return NextResponse.json({ error: 'Too many AI requests' }, { status: 429 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get('image');
  if (!(file instanceof File) || file.size === 0 || file.size > 10 * 1024 * 1024) {
    return NextResponse.json({ error: 'Provide an image under 10 MB.' }, { status: 400 });
  }

  const rawBuffer = Buffer.from(await file.arrayBuffer());
  const detected = await fileTypeFromBuffer(rawBuffer);
  if (!detected || !ALLOWED_IMAGE_MIMES.has(detected.mime)) {
    return NextResponse.json(
      { error: 'Only JPG, PNG, and WebP images are allowed.' },
      { status: 400 }
    );
  }

  try {
    const analysis = await analyzeRoadImage(rawBuffer, detected.mime);
    return NextResponse.json({ analysis }, { headers: { 'x-request-id': reqId } });
  } catch (err) {
    logger.warn(
      { reqId, err: err instanceof Error ? err.message : 'unknown' },
      'AI analysis failed'
    );
    return NextResponse.json(
      { error: 'Road analysis is temporarily unavailable.' },
      { status: 502 }
    );
  }
}
