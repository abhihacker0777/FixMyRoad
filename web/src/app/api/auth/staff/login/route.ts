import argon2 from 'argon2';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { allowRequest } from '@/lib/rateLimit';
import { sessionCookieOptions, signSessionToken, type UserRole } from '@/lib/session';

const schema = z.object({
  username: z.string().trim().min(2),
  password: z.string().min(4)
});

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!(await allowRequest(`staff-login:${ip}`, 15, 60))) {
    return NextResponse.json({ error: 'Too many login attempts.' }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Username and password are required.' }, { status: 400 });
  }

  const user = await prisma.user.findUnique({
    where: { username: parsed.data.username }
  });

  if (
    !user ||
    !user.isActive ||
    !user.passwordHash ||
    !['OFFICER', 'ADMIN', 'SUPER_ADMIN'].includes(user.role)
  ) {
    return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 });
  }

  const valid = await argon2.verify(user.passwordHash, parsed.data.password).catch(() => false);
  if (!valid) {
    await prisma.loginHistory.create({
      data: { userId: user.id, role: user.role, ipAddress: ip, success: false }
    });
    return NextResponse.json({ error: 'Invalid username or password.' }, { status: 401 });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() }
  });

  await prisma.loginHistory.create({
    data: {
      userId: user.id,
      role: user.role,
      ipAddress: ip,
      userAgent: request.headers.get('user-agent') ?? undefined,
      success: true
    }
  });

  const sessionUser = {
    id: user.id,
    email: user.email,
    username: user.username,
    name: user.name,
    role: user.role as UserRole
  };
  const token = await signSessionToken(sessionUser);

  const response = NextResponse.json({ ok: true, user: sessionUser });
  response.cookies.set(sessionCookieOptions().name, token, sessionCookieOptions());
  return response;
}
