import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

const emailSchema = z.object({ email: z.string().trim().email().or(z.literal('')) });

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
  }

  const { id } = await context.params;
  const parsed = emailSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid email address' }, { status: 400 });
  }

  const updated = await prisma.user.update({
    where: { id },
    data: { email: parsed.data.email || null },
    select: { id: true, username: true, email: true }
  });

  return NextResponse.json({ data: updated });
}
