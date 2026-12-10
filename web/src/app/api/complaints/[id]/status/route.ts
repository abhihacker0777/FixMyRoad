import { NextResponse } from 'next/server';
import { getRequestId, logger } from '@/lib/logger';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';
import { complaintStatusSchema } from '@/lib/validations/complaint';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const reqId = getRequestId(request);
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }
  if (!['OFFICER', 'ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return NextResponse.json({ error: 'Staff authorization required' }, { status: 403 });
  }

  const parsed = complaintStatusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid status update' }, { status: 400 });
  }

  const { id } = await params;
  const existing = await prisma.complaint.findFirst({
    where: { id, deletedAt: null }
  });
  if (!existing) {
    return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
  }

  const updated = await prisma.complaint.update({
    where: { id },
    data: {
      status: parsed.data.status,
      resolutionRemarks: parsed.data.resolutionRemarks ?? existing.resolutionRemarks,
      resolutionPhotoUrl: parsed.data.resolutionPhotoUrl ?? existing.resolutionPhotoUrl,
      resolvedAt: parsed.data.status === 'RESOLVED' ? new Date() : existing.resolvedAt
    }
  });

  await prisma.auditLog.create({
    data: {
      complaintId: id,
      action: 'STATUS_UPDATED',
      actorType: user.role,
      actorId: user.id,
      details: JSON.stringify({ status: parsed.data.status })
    }
  });

  logger.info({ reqId, id, status: parsed.data.status }, 'Complaint status updated');
  return NextResponse.json({ complaint: updated }, { headers: { 'x-request-id': reqId } });
}
