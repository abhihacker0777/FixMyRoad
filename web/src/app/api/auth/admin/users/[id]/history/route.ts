import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
  }

  const { id } = await context.params;
  const [loginHistory, passwordResets] = await Promise.all([
    prisma.loginHistory.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' },
      take: 30
    }),
    prisma.passwordResetLog.findMany({
      where: { userId: id },
      orderBy: { createdAt: 'desc' },
      take: 20
    })
  ]);

  return NextResponse.json({ loginHistory, passwordResets });
}
