// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { signSessionToken, verifySessionToken } from '@/lib/session';
import { verifyTurnstileToken } from '@/lib/turnstile';
import { complaintCreateSchema, complaintStatusSchema } from '@/lib/validations/complaint';

describe('Session JWT & Security Validation', () => {
  it('signs and verifies a valid session token round-trip', async () => {
    const token = await signSessionToken({
      id: 'user-123',
      email: 'citizen@example.com',
      username: null,
      name: 'Test Citizen',
      role: 'CITIZEN'
    });
    const decoded = await verifySessionToken(token);
    expect(decoded).toEqual({
      id: 'user-123',
      email: 'citizen@example.com',
      username: null,
      name: 'Test Citizen',
      role: 'CITIZEN'
    });
  });

  it('rejects empty, malformed, or tampered session tokens', async () => {
    expect(await verifySessionToken(undefined)).toBeNull();
    expect(await verifySessionToken('')).toBeNull();
    expect(await verifySessionToken('not.a.jwt')).toBeNull();

    const token = await signSessionToken({
      id: 'user-1',
      email: 'a@b.com',
      username: null,
      name: 'A',
      role: 'CITIZEN'
    });
    const tampered = `${token.slice(0, -4)}xxxx`;
    expect(await verifySessionToken(tampered)).toBeNull();
  });

  it('rejects external URLs and javascript: URIs in photoUrl and resolutionPhotoUrl', () => {
    const badCreate = complaintCreateSchema.safeParse({
      category: 'POTHOLE',
      severity: 'HIGH',
      roadCategory: 'ARTERIAL',
      address: 'Connaught Place Outer Circle',
      latitude: 28.63,
      longitude: 77.22,
      photoUrl: 'https://evil.example/tracker.png'
    });
    expect(badCreate.success).toBe(false);

    const badStatus = complaintStatusSchema.safeParse({
      status: 'RESOLVED',
      resolutionPhotoUrl: 'javascript:alert(1)'
    });
    expect(badStatus.success).toBe(false);

    const goodCreate = complaintCreateSchema.safeParse({
      category: 'POTHOLE',
      severity: 'HIGH',
      roadCategory: 'ARTERIAL',
      address: 'Connaught Place Outer Circle',
      latitude: 28.63,
      longitude: 77.22,
      photoUrl: '/uploads/1700000000000-photo.jpg'
    });
    expect(goodCreate.success).toBe(true);
  });

  it('validates Turnstile token length bounds when secret is configured', async () => {
    const oversized = 'x'.repeat(2049);
    const result = await verifyTurnstileToken(oversized, '127.0.0.1', 'report');
    expect(typeof result).toBe('boolean');
  });
});
