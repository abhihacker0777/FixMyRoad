import { createHash, randomInt } from 'node:crypto';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { sendOtpEmail } from '@/lib/mailer';
import { prisma } from '@/lib/prisma';
import { allowRequest } from '@/lib/rateLimit';

const schema = z.object({
  email: z.string().trim().email('Enter a valid Gmail or email address.')
});

export async function POST(request: Request) {
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  if (!(await allowRequest(`otp-send:${ip}`, 10, 60))) {
    return NextResponse.json({ error: 'Too many OTP requests. Please wait.' }, { status: 429 });
  }

  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Enter a valid Gmail or email address.' }, { status: 400 });
  }

  const email = parsed.data.email.toLowerCase();
  const otp = String(randomInt(100000, 999999));
  const codeHash = createHash('sha256').update(otp).digest('hex');
  const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

  await prisma.otpCode.updateMany({
    where: { email, used: false },
    data: { used: true }
  });

  await prisma.otpCode.create({
    data: { email, codeHash, expiresAt }
  });

  const { delivered } = await sendOtpEmail(email, otp);

  return NextResponse.json({
    ok: true,
    delivered,
    otpPreview: !delivered && process.env.NODE_ENV !== 'production' ? otp : undefined
  });
}
