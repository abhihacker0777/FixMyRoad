import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';
import { feedbackSchema } from '@/lib/validations/complaint';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const parsed = feedbackSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid feedback payload' }, { status: 400 });
  }

  const { id } = await params;
  const complaint = await prisma.complaint.findFirst({
    where: { id, userId: user.id, deletedAt: null }
  });
  if (!complaint) {
    return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
  }

  const updated = await prisma.complaint.update({
    where: { id },
    data: {
      citizenRating: parsed.data.rating,
      citizenFeedback: parsed.data.comment ?? null,
      citizenVerified: parsed.data.rating >= 3,
      status: parsed.data.rating >= 3 ? 'VERIFIED' : complaint.status
    }
  });

  await prisma.auditLog.create({
    data: {
      complaintId: id,
      action: 'VERIFIED',
      actorType: 'CITIZEN',
      actorId: user.id,
      details: JSON.stringify({ rating: parsed.data.rating })
    }
  });

  return NextResponse.json({ complaint: updated });
}
