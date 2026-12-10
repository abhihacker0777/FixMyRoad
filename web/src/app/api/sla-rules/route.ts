import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

const updateRuleSchema = z.object({
  id: z.string().min(1),
  resolutionHours: z.number().int().min(1).max(720),
  warningHours: z.number().int().min(1).max(720)
});

export async function GET() {
  const user = await getSessionUser();
  if (!user || !['ADMIN', 'SUPER_ADMIN', 'OFFICER'].includes(user.role)) {
    return NextResponse.json({ error: 'Staff access required' }, { status: 403 });
  }

  const rules = await prisma.slaRule.findMany({
    orderBy: [{ roadCategory: 'asc' }, { severity: 'asc' }]
  });
  return NextResponse.json({ rules });
}

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user || !['ADMIN', 'SUPER_ADMIN'].includes(user.role)) {
    return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
  }

  const parsed = updateRuleSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid SLA rule payload' }, { status: 400 });
  }

  const rule = await prisma.slaRule.update({
    where: { id: parsed.data.id },
    data: {
      resolutionHours: parsed.data.resolutionHours,
      warningHours: parsed.data.warningHours
    }
  });
  return NextResponse.json({ rule });
}
