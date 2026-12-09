import crypto from 'node:crypto';
import { z } from 'zod';
import { env } from '@/lib/env';
import { jsonWithRequestId, logEvent, requestId } from '@/lib/request-context';

const webhookEventSchema = z.object({
  event: z.enum(['ai.analysis.completed', 'storage.scan.completed', 'sla.escalated']),
  complaintId: z.string().uuid().optional(),
  payload: z.record(z.string(), z.unknown()).default({})
});

function verifySignature(rawBody: string, signatureHeader: string | null): boolean {
  if (!env.WEBHOOK_SECRET) return process.env.NODE_ENV !== 'production';
  if (!signatureHeader) return false;
  const expected = crypto.createHmac('sha256', env.WEBHOOK_SECRET).update(rawBody).digest('hex');
  const provided = signatureHeader.replace(/^sha256=/, '');
  if (expected.length !== provided.length) return false;
  return crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(provided));
}

export async function POST(request: Request) {
  const reqId = requestId(request);
  const rawBody = await request.text();
  const signature = request.headers.get('x-fixmyroad-signature');
  if (!verifySignature(rawBody, signature)) {
    logEvent('webhook.signature.invalid', { reqId });
    return jsonWithRequestId({ error: 'Invalid webhook signature' }, reqId, { status: 401 });
  }

  const parsed = webhookEventSchema.safeParse(JSON.parse(rawBody || '{}'));
  if (!parsed.success) {
    return jsonWithRequestId({ error: 'Invalid webhook payload' }, reqId, { status: 400 });
  }

  logEvent('webhook.received', {
    reqId,
    webhookEvent: parsed.data.event,
    complaintId: parsed.data.complaintId
  });
  return jsonWithRequestId({ received: true, event: parsed.data.event }, reqId);
}
