import { NextResponse } from 'next/server';
import { getRequestId, logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { enqueueSlaCheck } from '@/lib/queue';
import { allowRequest } from '@/lib/rateLimit';
import { getSessionUser } from '@/lib/session';
import { verifyTurnstileToken } from '@/lib/turnstile';
import { complaintCreateSchema } from '@/lib/validations/complaint';

const SLA_HOURS: Record<string, number> = {
  CRITICAL: 24,
  HIGH: 48,
  MEDIUM: 72,
  LOW: 120
};

function generateCode(): string {
  const suffix = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `IN-FMR-${new Date().getFullYear()}-${suffix}`;
}

export async function GET(request: Request) {
  const reqId = getRequestId(request);
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const url = new URL(request.url);
  const statusFilter = url.searchParams.get('status');
  const severityFilter = url.searchParams.get('severity');
  const categoryFilter = url.searchParams.get('category');
  const search = url.searchParams.get('search')?.trim();

  const isStaff = ['OFFICER', 'ADMIN', 'SUPER_ADMIN'].includes(user.role);
  const complaints = await prisma.complaint.findMany({
    where: {
      deletedAt: null,
      ...(isStaff ? {} : { userId: user.id }),
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(severityFilter ? { severity: severityFilter } : {}),
      ...(categoryFilter ? { category: categoryFilter } : {}),
      ...(search
        ? {
            OR: [
              { complaintCode: { contains: search, mode: 'insensitive' } },
              { address: { contains: search, mode: 'insensitive' } },
              { description: { contains: search, mode: 'insensitive' } }
            ]
          }
        : {})
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
    include: {
      authority: { select: { code: true, name: true, nameHi: true } },
      jurisdiction: { select: { state: true, district: true, name: true } }
    }
  });

  return NextResponse.json(
    { complaints, items: complaints },
    { headers: { 'x-request-id': reqId } }
  );
}

export async function POST(request: Request) {
  const reqId = getRequestId(request);
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!(await allowRequest(`complaint:${ip}`, 20, 60))) {
    return NextResponse.json({ error: 'Too many requests' }, { status: 429 });
  }

  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const parsed = complaintCreateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Invalid complaint details', issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  if (!(await verifyTurnstileToken(parsed.data.turnstileToken, ip, 'report'))) {
    return NextResponse.json({ error: 'Verification challenge failed' }, { status: 403 });
  }

  const slaHours = SLA_HOURS[parsed.data.severity] ?? 72;
  const slaDeadline = new Date(Date.now() + slaHours * 3_600_000);
  const complaintCode = generateCode();

  const authority = await prisma.authority.findFirst();
  const jurisdiction = await prisma.jurisdiction.findFirst();

  const complaint = await prisma.complaint.create({
    data: {
      complaintCode,
      userId: user.id,
      authorityId: authority?.id,
      jurisdictionId: jurisdiction?.id,
      category: parsed.data.category,
      severity: parsed.data.severity,
      roadCategory: parsed.data.roadCategory,
      address: parsed.data.address,
      pincode: parsed.data.pincode || null,
      description: parsed.data.description || null,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      photoUrl: parsed.data.photoUrl,
      slaHours,
      slaDeadline
    }
  });

  await prisma.auditLog.create({
    data: {
      complaintId: complaint.id,
      action: 'CREATED',
      actorType: user.role,
      actorId: user.id,
      details: JSON.stringify({ complaintCode, severity: parsed.data.severity })
    }
  });

  await enqueueSlaCheck({
    complaintId: complaint.id,
    complaintCode,
    slaDeadline: slaDeadline.toISOString()
  }).catch(() => undefined);

  logger.info({ reqId, complaintCode }, 'Complaint created');
  return NextResponse.json({ complaint }, { status: 201, headers: { 'x-request-id': reqId } });
}
