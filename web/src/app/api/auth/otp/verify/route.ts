import { createHash } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { allowRequest } from '@/lib/rateLimit';
import { sessionCookieOptions, signSessionToken, type UserRole } from '@/lib/session';

const schema = z.object({
  email: z.string().trim().email(),
  otp: z
    .string()
    .trim()
    .regex(/^\d{6}$/, 'Enter the 6-digit OTP.')
});

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!(await allowRequest(`otp-verify:${ip}`, 15, 60))) {
    return NextResponse.json({ error: 'Too many attempts. Please wait.' }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid email or 6-digit OTP.' }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const codeHash = createHash('sha256').update(parsed.data.otp).digest('hex');

  const record = await prisma.otpCode.findFirst({
    where: {
      email,
      codeHash,
      used: false,
      expiresAt: { gt: new Date() }
    },
    orderBy: { createdAt: 'desc' }
  });

  if (!record) {
    return NextResponse.json({ error: 'Invalid or expired OTP.' }, { status: 401 });
  }

  await prisma.otpCode.update({
    where: { id: record.id },
    data: { used: true }
  });

  const user = await prisma.user.upsert({
    where: { email },
    update: { lastLoginAt: new Date() },
    create: {
      email,
      name: email.split('@')[0] ?? 'Citizen',
      role: 'CITIZEN'
    }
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
