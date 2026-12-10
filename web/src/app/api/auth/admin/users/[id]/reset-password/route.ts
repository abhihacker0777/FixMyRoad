import argon2 from 'argon2';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

const resetSchema = z.object({ newPassword: z.string().min(6).max(128) });

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getSessionUser();
  if (!user || user.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
  }

  const { id } = await context.params;
  const parsed = resetSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
  }

  const passwordHash = await argon2.hash(parsed.data.newPassword);
  await prisma.user.update({
    where: { id },
    data: { passwordHash }
  });

  await prisma.passwordResetLog.create({
    data: {
      userId: id,
      resetBy: user.username ?? user.id
    }
  });

  return NextResponse.json({ ok: true });
}
