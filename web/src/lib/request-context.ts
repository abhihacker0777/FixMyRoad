import { NextResponse } from 'next/server';
import pino from 'pino';

const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  base: { service: 'fixmyroad-web' }
});

export function requestId(request: Request): string {
  return request.headers.get('x-request-id')?.slice(0, 128) || crypto.randomUUID();
}

export function jsonWithRequestId<T>(body: T, requestIdValue: string, init?: ResponseInit) {
  const response = NextResponse.json(body, init);
  response.headers.set('x-request-id', requestIdValue);
  return response;
}

export function logEvent(event: string, fields: Record<string, unknown> = {}) {
  logger.info({ event, ...fields });
}
