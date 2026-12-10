import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getRedis } from '@/lib/redis';

export async function GET() {
  let postgres = 'down';
  let redis = 'down';

  try {
    await prisma.$queryRaw`SELECT 1`;
    postgres = 'ok';
  } catch {
    postgres = 'down';
  }

  try {
    const client = getRedis();
    if (client) {
      if (client.status === 'wait') await client.connect();
      const pong = await client.ping();
      if (pong === 'PONG') redis = 'ok';
    }
  } catch {
    redis = 'down';
  }

  return NextResponse.json({
    status: postgres === 'ok' ? 'ok' : 'degraded',
    postgres,
    redis,
    timestamp: new Date().toISOString()
  });
}
