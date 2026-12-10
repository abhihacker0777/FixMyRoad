import { getRedis } from './redis';

const memoryBuckets = new Map<string, { count: number; resetAt: number }>();

export async function allowRequest(key: string, limit = 20, windowSeconds = 60): Promise<boolean> {
  const redis = getRedis();
  if (redis) {
    try {
      if (redis.status === 'wait') await redis.connect();
      const count = await redis.incr(`rl:${key}`);
      if (count === 1) await redis.expire(`rl:${key}`, windowSeconds);
      return count <= limit;
    } catch {
      /* fallback to in-memory sliding window */
    }
  }

  const now = Date.now();
  const entry = memoryBuckets.get(key);
  if (!entry || entry.resetAt <= now) {
    memoryBuckets.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return true;
  }
  entry.count += 1;
  return entry.count <= limit;
}
