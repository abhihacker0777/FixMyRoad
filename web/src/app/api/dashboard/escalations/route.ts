import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

export async function GET() {
  const user = await getSessionUser();
  if (!user || !['OFFICER', 'ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return NextResponse.json({ error: 'Staff authorization required' }, { status: 403 });
  }

  const escalations = await prisma.complaint.findMany({
    where: {
      deletedAt: null,
      status: { notIn: ['RESOLVED', 'VERIFIED'] },
      OR: [{ slaBreached: true }, { slaDeadline: { lt: new Date() } }]
    },
    orderBy: { slaDeadline: 'asc' },
    take: 50,
    include: {
      authority: { select: { code: true, name: true } }
    }
  });

  return NextResponse.json({ escalations });
}
