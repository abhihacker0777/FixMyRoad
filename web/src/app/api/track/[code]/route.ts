import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

export async function GET(_request: Request, { params }: { params: Promise<{ code: string }> }) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const { code } = await params;
  const complaint = await prisma.complaint.findFirst({
    where: {
      complaintCode: code.toUpperCase(),
      deletedAt: null
    },
    include: {
      authority: { select: { code: true, name: true, nameHi: true } },
      jurisdiction: { select: { state: true, district: true, name: true } },
      escalations: { orderBy: { escalatedAt: 'desc' } },
      auditLogs: { orderBy: { timestamp: 'desc' } }
    }
  });

  if (!complaint) {
    return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
  }

  const isStaff = ['OFFICER', 'ADMIN', 'SUPER_ADMIN'].includes(user.role);
  if (!isStaff && complaint.userId !== user.id) {
    return NextResponse.json({ error: 'Complaint not found' }, { status: 404 });
  }

  return NextResponse.json({ complaint });
}
