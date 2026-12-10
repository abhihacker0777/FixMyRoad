import argon2 from 'argon2';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  email: z.string().trim().email().optional().or(z.literal('')),
  emailNotifications: z.boolean().optional(),
  newPassword: z.string().min(6).max(128).optional()
});

export async function PATCH(request: Request) {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const parsed = profileUpdateSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid profile update payload' }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (parsed.data.name !== undefined) data.name = parsed.data.name;
  if (parsed.data.email !== undefined) data.email = parsed.data.email || null;
  if (parsed.data.emailNotifications !== undefined) {
    data.emailNotifications = parsed.data.emailNotifications;
  }
  if (parsed.data.newPassword) {
    data.passwordHash = await argon2.hash(parsed.data.newPassword);
  }

  const updated = await prisma.user.update({
    where: { id: user.id },
    data,
    select: {
      id: true,
      username: true,
      name: true,
      email: true,
      role: true,
      emailNotifications: true
    }
  });

  return NextResponse.json({ user: updated });
}
