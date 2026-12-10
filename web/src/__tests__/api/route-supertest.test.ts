import http from 'node:http';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/prisma', () => ({
  prisma: { $queryRaw: vi.fn().mockResolvedValue([{ '?column?': 1 }]) }
}));

vi.mock('@/lib/redis', () => ({
  getRedis: vi.fn(() => ({ status: 'ready', ping: vi.fn().mockResolvedValue('PONG') }))
}));

import { GET } from '@/app/api/health/route';

describe('Supertest Next.js Route Handler integration', () => {
  it('GET /api/health returns 200 with ok status via supertest', async () => {
    const server = http.createServer(async (_req, res) => {
      const response = await GET();
      const body = await response.text();
      res.statusCode = response.status;
      res.setHeader('content-type', 'application/json');
      res.end(body);
    });

    const res = await request(server).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ status: 'ok', postgres: 'ok', redis: 'ok' });
    server.close();
  });
});
