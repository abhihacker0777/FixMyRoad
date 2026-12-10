import { describe, expect, it, vi } from 'vitest';
import { GET } from '@/app/api/health/route';

vi.mock('@/lib/prisma', () => ({
  prisma: {
    $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }])
  }
}));

vi.mock('@/lib/redis', () => ({
  getRedis: vi.fn().mockReturnValue(null)
}));

describe('/api/health', () => {
  it('returns ok when postgres responds', async () => {
    const res = await GET();
    expect(res.status).toBe(200);
    const body = (await res.json()) as { status: string; postgres: string };
    expect(body.status).toBe('ok');
    expect(body.postgres).toBe('ok');
  });
});
