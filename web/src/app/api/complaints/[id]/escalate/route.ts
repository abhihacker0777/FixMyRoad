import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getRequestId } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

const escalateSchema = z.object({
  reason: z.string().trim().max(500).optional()
});

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const reqId = getRequestId(request);
  const user = await getSessionUser();
  if (!user || !['OFFICER', 'ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return NextResponse.json({ error: 'Staff access required' }, { status: 403 });
  }

  const { id } = await context.params;
  const parsed = escalateSchema.safeParse(await request.json().catch(() => ({})));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid escalation reason' }, { status: 400 });
  }

  const existing = await prisma.complaint.findFirst({
    where: { id, deletedAt: null }
  });
  if (!existing) {
    return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
  }
  if (existing.status === 'RESOLVED' || existing.status === 'VERIFIED') {
    return NextResponse.json({ error: 'Completed reports cannot be escalated' }, { status: 409 });
  }

  const fromLevel = existing.escalationLevel;
  const toLevel = Math.min(fromLevel + 1, 3);
  const reason = parsed.data.reason || 'Escalated to Central Command Center due to SLA timeout';

  const updated = await prisma.$transaction(async (tx) => {
    const row = await tx.complaint.update({
      where: { id },
      data: {
        escalationLevel: toLevel,
        slaBreached: true
      }
    });

    await tx.escalationLog.create({
      data: {
        complaintId: id,
        fromLevel,
        toLevel,
        reason,
        escalatedToTitle: toLevel >= 2 ? 'State Command Center' : 'District Nodal Officer'
      }
    });

    await tx.auditLog.create({
      data: {
        complaintId: id,
        action: 'ESCALATED',
        actorType: user.role,
        actorId: user.id,
        details: `${existing.complaintCode} escalated from L${fromLevel} to L${toLevel}: ${reason}`
      }
    });

    return row;
  });

  return NextResponse.json({ complaint: updated }, { headers: { 'x-request-id': reqId } });
}
