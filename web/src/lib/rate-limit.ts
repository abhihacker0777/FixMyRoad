import IORedis from 'ioredis';
import { env } from './env';

let redis: IORedis | null = null;
const localHits = new Map<string, { count: number; resetAt: number }>();

export function getRedisClient(): IORedis | null {
  if (!env.REDIS_URL) return null;
  redis ??= new IORedis(env.REDIS_URL, {
    maxRetriesPerRequest: 1,
    enableReadyCheck: false,
    lazyConnect: true
  });
  return redis;
}

export async function allowRequest(key: string, limit = 30, windowSeconds = 60): Promise<boolean> {
  const client = getRedisClient();
  if (client) {
    try {
      if (client.status === 'wait') await client.connect();
      const count = await client.incr(`fixmyroad:rate:${key}`);
      if (count === 1) await client.expire(`fixmyroad:rate:${key}`, windowSeconds);
      return count <= limit;
    } catch {
      /* fall back to bounded in-memory limiter when Redis is unavailable */
    }
  }
  const now = Date.now();
  const current = localHits.get(key);
  if (!current || current.resetAt <= now) {
    localHits.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return true;
  }
  current.count += 1;
  return current.count <= limit;
}
