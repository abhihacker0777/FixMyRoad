import { beforeEach, describe, expect, it, vi } from 'vitest';

const {
  mockGetSessionUser,
  mockComplaintFindFirst,
  mockComplaintUpdate,
  mockAuditCreate,
  mockEscalationCreate,
  mockOtpFindFirst,
  mockOtpUpdateMany,
  mockUserFindUnique,
  mockAllowRequest,
  mockTransaction
} = vi.hoisted(() => ({
  mockGetSessionUser: vi.fn(),
  mockComplaintFindFirst: vi.fn(),
  mockComplaintUpdate: vi.fn(),
  mockAuditCreate: vi.fn(),
  mockEscalationCreate: vi.fn(),
  mockOtpFindFirst: vi.fn(),
  mockOtpUpdateMany: vi.fn(),
  mockUserFindUnique: vi.fn(),
  mockAllowRequest: vi.fn(),
  mockTransaction: vi.fn()
}));

vi.mock('@/lib/session', async () => {
  const actual = await vi.importActual<typeof import('@/lib/session')>('@/lib/session');
  return { ...actual, getSessionUser: mockGetSessionUser };
});

vi.mock('@/lib/rateLimit', () => ({
  allowRequest: mockAllowRequest
}));

vi.mock('@/lib/prisma', () => ({
  prisma: {
    complaint: {
      findFirst: mockComplaintFindFirst,
      update: mockComplaintUpdate
    },
    auditLog: { create: mockAuditCreate },
    escalationLog: { create: mockEscalationCreate },
    otpCode: {
      findFirst: mockOtpFindFirst,
      updateMany: mockOtpUpdateMany
    },
    user: {
      findUnique: mockUserFindUnique
    },
    $transaction: mockTransaction
  }
}));

import { POST as verifyOtpPost } from '@/app/api/auth/otp/verify/route';
import { POST as escalatePost } from '@/app/api/complaints/[id]/escalate/route';
import { POST as feedbackPost } from '@/app/api/complaints/[id]/feedback/route';
import { GET as trackGet } from '@/app/api/track/[code]/route';

describe('API RBAC & IDOR Protections', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockAllowRequest.mockResolvedValue(true);
    mockTransaction.mockImplementation(async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        complaint: { update: mockComplaintUpdate },
        auditLog: { create: mockAuditCreate },
        escalationLog: { create: mockEscalationCreate }
      })
    );
  });

  it('blocks IDOR on GET /api/track/[code] when citizen requests another user complaint', async () => {
    mockGetSessionUser.mockResolvedValue({
      id: 'citizen-1',
      email: 'c1@example.com',
      username: null,
      name: 'C1',
      role: 'CITIZEN'
    });
    mockComplaintFindFirst.mockResolvedValue({
      id: 'comp-1',
      complaintCode: 'IN-FMR-2026-ABCD',
      userId: 'citizen-2'
    });

    const res = await trackGet(new Request('http://localhost/api/track/IN-FMR-2026-ABCD'), {
      params: Promise.resolve({ code: 'IN-FMR-2026-ABCD' })
    });
    expect(res.status).toBe(404);
  });

  it('allows owner or staff on GET /api/track/[code]', async () => {
    mockGetSessionUser.mockResolvedValue({
      id: 'officer-1',
      email: null,
      username: 'officer1',
      name: 'Officer',
      role: 'OFFICER'
    });
    mockComplaintFindFirst.mockResolvedValue({
      id: 'comp-1',
      complaintCode: 'IN-FMR-2026-ABCD',
      userId: 'citizen-2'
    });

    const res = await trackGet(new Request('http://localhost/api/track/IN-FMR-2026-ABCD'), {
      params: Promise.resolve({ code: 'IN-FMR-2026-ABCD' })
    });
    expect(res.status).toBe(200);
  });

  it('blocks staff privilege escalation via citizen OTP verify', async () => {
    mockOtpFindFirst.mockResolvedValue({ id: 'otp-1' });
    mockOtpUpdateMany.mockResolvedValue({ count: 1 });
    mockUserFindUnique.mockResolvedValue({
      id: 'admin-1',
      email: 'admin@gov.in',
      role: 'ADMIN',
      isActive: true
    });

    const res = await verifyOtpPost(
      new Request('http://localhost/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: 'admin@gov.in', otp: '123456' })
      })
    );
    expect(res.status).toBe(403);
  });

  it('prevents citizens from escalating and prevents escalating resolved complaints', async () => {
    mockGetSessionUser.mockResolvedValue({
      id: 'citizen-1',
      email: 'c1@example.com',
      username: null,
      name: 'C1',
      role: 'CITIZEN'
    });
    const forbidden = await escalatePost(
      new Request('http://localhost/api/complaints/c1/escalate', { method: 'POST' }),
      { params: Promise.resolve({ id: 'c1' }) }
    );
    expect(forbidden.status).toBe(403);

    mockGetSessionUser.mockResolvedValue({
      id: 'officer-1',
      email: null,
      username: 'officer1',
      name: 'Officer',
      role: 'OFFICER'
    });
    mockComplaintFindFirst.mockResolvedValue({
      id: 'c1',
      complaintCode: 'IN-FMR-2026-1111',
      status: 'RESOLVED',
      escalationLevel: 0
    });
    const conflict = await escalatePost(
      new Request('http://localhost/api/complaints/c1/escalate', { method: 'POST' }),
      { params: Promise.resolve({ id: 'c1' }) }
    );
    expect(conflict.status).toBe(409);
  });

  it('rejects citizen feedback before repair is RESOLVED and allows reopen when verified=false', async () => {
    mockGetSessionUser.mockResolvedValue({
      id: 'citizen-1',
      email: 'c1@example.com',
      username: null,
      name: 'C1',
      role: 'CITIZEN'
    });
    mockComplaintFindFirst.mockResolvedValue({
      id: 'c1',
      userId: 'citizen-1',
      status: 'SUBMITTED'
    });

    const tooEarly = await feedbackPost(
      new Request('http://localhost/api/complaints/c1/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ rating: 5, comment: 'Great' })
      }),
      { params: Promise.resolve({ id: 'c1' }) }
    );
    expect(tooEarly.status).toBe(409);

    mockComplaintFindFirst.mockResolvedValue({
      id: 'c1',
      userId: 'citizen-1',
      status: 'RESOLVED'
    });
    mockComplaintUpdate.mockResolvedValue({ id: 'c1', status: 'IN_PROGRESS' });

    const reopen = await feedbackPost(
      new Request('http://localhost/api/complaints/c1/feedback', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ rating: 2, comment: 'Still broken', verified: false })
      }),
      { params: Promise.resolve({ id: 'c1' }) }
    );
    expect(reopen.status).toBe(200);
    expect(mockComplaintUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'IN_PROGRESS', citizenVerified: false })
      })
    );
  });
});
