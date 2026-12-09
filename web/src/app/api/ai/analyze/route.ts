import { analyzeWithGemini } from '@/lib/gemini';
import { verifyImageMagicBytes } from '@/lib/image';
import { scanFileForMalware } from '@/lib/malware';
import { allowRequest } from '@/lib/rate-limit';
import { jsonWithRequestId, logEvent, requestId } from '@/lib/request-context';

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export async function POST(request: Request) {
  const reqId = requestId(request);
  const origin = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!(await allowRequest(`ai:${origin}`, 10))) {
    return jsonWithRequestId({ error: 'Too many requests' }, reqId, { status: 429 });
  }

  const formData = await request.formData().catch(() => null);
  const file = formData?.get('image');
  if (!(file instanceof File) || !ALLOWED_TYPES.has(file.type) || file.size > 10 * 1024 * 1024) {
    return jsonWithRequestId(
      { error: 'Provide a valid JPG, PNG, or WebP image under 10 MB.' },
      reqId,
      {
        status: 400
      }
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  if (!verifyImageMagicBytes(bytes, file.type as 'image/jpeg' | 'image/png' | 'image/webp')) {
    return jsonWithRequestId({ error: 'Image failed file-signature validation.' }, reqId, {
      status: 400
    });
  }
  const scan = await scanFileForMalware(bytes);
  if (!scan.clean) {
    return jsonWithRequestId({ error: scan.reason ?? 'Malware detected' }, reqId, { status: 400 });
  }

  try {
    const analysis = await analyzeWithGemini(file);
    return jsonWithRequestId({ analysis }, reqId);
  } catch (error) {
    logEvent('ai.analyze.error', {
      reqId,
      error: error instanceof Error ? error.message : 'unknown'
    });
    return jsonWithRequestId({ error: 'AI analysis is temporarily unavailable.' }, reqId, {
      status: 502
    });
  }
}
