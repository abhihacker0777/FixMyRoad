import { describe, expect, it } from 'vitest';
import { GET, POST } from './route';
import { POST as signUploadPost } from '../uploads/sign/route';
import { POST as readUploadPost } from '../uploads/read/route';
import { POST as webhookPost } from '../webhooks/route';

describe('API route handlers', () => {
  it('creates and lists dev complaints via /api/complaints', async () => {
    const createReq = new Request('http://localhost:3001/api/complaints', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        category: 'POTHOLE',
        severity: 'HIGH',
        address: 'Ring Road Sector 5',
        description: 'Large pothole near pedestrian crossing.',
        latitude: 28.6139,
        longitude: 77.209
      })
    });
    const createRes = await POST(createReq);
    expect(createRes.status).toBe(201);
    const created = (await createRes.json()) as { complaint: { complaintCode: string } };
    expect(created.complaint.complaintCode).toMatch(/^FMR-/);

    const listRes = await GET(new Request('http://localhost:3001/api/complaints'));
    expect(listRes.status).toBe(200);
    const listed = (await listRes.json()) as { complaints: Array<{ complaintCode: string }> };
    expect(listed.complaints.some((c) => c.complaintCode === created.complaint.complaintCode)).toBe(
      true
    );
  });

  it('rejects invalid image upload signing requests', async () => {
    const req = new Request('http://localhost:3001/api/uploads/sign', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        filename: '../evil.exe',
        contentType: 'application/octet-stream',
        size: 100
      })
    });
    const res = await signUploadPost(req);
    expect(res.status).toBe(400);
  });

  it('accepts valid webhook events in dev mode', async () => {
    const req = new Request('http://localhost:3001/api/webhooks', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ event: 'sla.escalated', payload: { code: 'FMR-TEST01' } })
    });
    const res = await webhookPost(req);
    expect(res.status).toBe(200);
  });

  it('rejects invalid private storage read requests', async () => {
    const req = new Request('http://localhost:3001/api/uploads/read', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ bucket: 'unknown-bucket', path: 'x' })
    });
    const res = await readUploadPost(req);
    expect(res.status).toBe(400);
  });
});
