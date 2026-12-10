import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

export async function GET() {
  const user = await getSessionUser();
  if (!user || !['OFFICER', 'ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return NextResponse.json({ error: 'Staff authorization required' }, { status: 403 });
  }

  const authorities = await prisma.authority.findMany({
    include: {
      complaints: {
        where: { deletedAt: null },
        select: { status: true, slaBreached: true }
      }
    }
  });

  const leaderboard = authorities
    .map((auth) => {
      const total = auth.complaints.length;
      const resolved = auth.complaints.filter((c) =>
        ['RESOLVED', 'VERIFIED'].includes(c.status)
      ).length;
      const breached = auth.complaints.filter((c) => c.slaBreached).length;
      const compliancePercent = total > 0 ? Math.round((resolved / total) * 100) : 100;
      const score = Math.max(0, Math.min(100, compliancePercent - breached * 2));
      const badge =
        score >= 90
          ? 'Gold SLA'
          : score >= 75
            ? 'Silver SLA'
            : score >= 60
              ? 'Bronze SLA'
              : 'Needs Review';

      return {
        id: auth.id,
        code: auth.code,
        department: auth.name,
        nameHi: auth.nameHi,
        type: auth.type,
        total,
        resolved,
        breached,
        compliancePercent,
        score,
        badge
      };
    })
    .sort((a, b) => b.score - a.score);

  return NextResponse.json({ leaderboard });
}
