import { getRedisClient } from './rate-limit';

export async function getCached<T>(key: string): Promise<T | null> {
  const client = getRedisClient();
  if (!client) return null;
  try {
    if (client.status === 'wait') await client.connect();
    const raw = await client.get(`fixmyroad:cache:${key}`);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export async function setCached(key: string, value: unknown, ttlSeconds = 60): Promise<void> {
  const client = getRedisClient();
  if (!client) return;
  try {
    if (client.status === 'wait') await client.connect();
    await client.set(`fixmyroad:cache:${key}`, JSON.stringify(value), 'EX', ttlSeconds);
  } catch {
    /* ignore cache write failure */
  }
}
