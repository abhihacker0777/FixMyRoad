import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';

const server = setupServer(
  http.get('http://localhost/api/complaints/summary', () =>
    HttpResponse.json({
      states: [{ state: 'Delhi', district: 'New Delhi', total: 4, resolved: 2 }]
    })
  ),
  http.post('http://localhost/api/auth/otp/send', async ({ request }) => {
    const body = (await request.json()) as { email?: string };
    if (!body.email || !body.email.includes('@')) {
      return HttpResponse.json({ error: 'Invalid email' }, { status: 400 });
    }
    return HttpResponse.json({ sent: true });
  })
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

describe('MSW API contract mocks', () => {
  it('returns privacy-safe state/district summary', async () => {
    const res = await fetch('http://localhost/api/complaints/summary');
    const json = (await res.json()) as { states: Array<{ state: string; total: number }> };
    expect(res.status).toBe(200);
    expect(json.states[0]?.state).toBe('Delhi');
  });

  it('rejects malformed email on OTP send', async () => {
    const res = await fetch('http://localhost/api/auth/otp/send', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'not-an-email' })
    });
    expect(res.status).toBe(400);
  });
});
