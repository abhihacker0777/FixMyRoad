import { trace } from '@opentelemetry/api';
import pino from 'pino';

export const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  base: { service: 'fixmyroad-web' }
});

export function getRequestId(request?: Request): string {
  const headerId = request?.headers.get('x-request-id');
  const activeSpan = trace.getActiveSpan();
  return headerId ?? activeSpan?.spanContext().traceId ?? crypto.randomUUID();
}
