import { NextResponse } from 'next/server';
import { env } from '@/lib/env';
import { getRedisClient } from '@/lib/rate-limit';

export async function GET() {
  let redisOk = false;
  const redis = getRedisClient();
  if (redis) {
    try {
      if (redis.status === 'wait') await redis.connect();
      redisOk = (await redis.ping()) === 'PONG';
    } catch {
      redisOk = false;
    }
  }
  return NextResponse.json({
    status: 'ok',
    service: 'fixmyroad-web',
    supabaseConfigured: Boolean(env.NEXT_PUBLIC_SUPABASE_URL),
    redisConfigured: Boolean(env.REDIS_URL),
    redisOk,
    geminiConfigured: Boolean(env.GEMINI_API_KEY)
  });
}
