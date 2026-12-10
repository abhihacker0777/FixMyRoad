import { NextResponse } from 'next/server';
import { getRequestId } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const reqId = getRequestId(request);
  const user = await getSessionUser();
  if (!user || !['OFFICER', 'ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return NextResponse.json({ error: 'Staff access required' }, { status: 403 });
  }

  const { id } = await context.params;
  const body = (await request.json().catch(() => ({}))) as { reason?: string };

  const existing = await prisma.complaint.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
  }

  const fromLevel = existing.escalationLevel;
  const toLevel = Math.min(fromLevel + 1, 3);
  const reason = body.reason?.trim() || 'Escalated to Central Command Center due to SLA timeout';

  const updated = await prisma.complaint.update({
    where: { id },
    data: {
      escalationLevel: toLevel,
      slaBreached: true
    }
  });

  await prisma.escalationLog.create({
    data: {
      complaintId: id,
      fromLevel,
      toLevel,
      reason,
      escalatedToTitle: toLevel >= 2 ? 'State Command Center' : 'District Nodal Officer'
    }
  });

  await prisma.auditLog.create({
    data: {
      complaintId: id,
      action: 'ESCALATED',
      actorType: user.role,
      actorId: user.id,
      details: `${existing.complaintCode} escalated from L${fromLevel} to L${toLevel}: ${reason}`
    }
  });

  return NextResponse.json({ complaint: updated }, { headers: { 'x-request-id': reqId } });
}
