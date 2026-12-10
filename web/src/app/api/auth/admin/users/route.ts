import argon2 from 'argon2';
import { NextResponse } from 'next/server';
import { z } from 'zod';
import { prisma } from '@/lib/prisma';
import { getSessionUser } from '@/lib/session';

const createStaffSchema = z.object({
  username: z.string().trim().min(3).max(60),
  password: z.string().min(6).max(128),
  name: z.string().trim().min(2).max(120),
  phone: z.string().trim().optional(),
  email: z.string().trim().email().optional().or(z.literal('')),
  role: z.enum(['ADMIN', 'OFFICER', 'SUPER_ADMIN'])
});

export async function GET() {
  const user = await getSessionUser();
  if (!user || user.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
  }

  const users = await prisma.user.findMany({
    where: { role: { in: ['ADMIN', 'OFFICER', 'SUPER_ADMIN'] } },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      username: true,
      name: true,
      phone: true,
      email: true,
      role: true,
      isActive: true,
      emailNotifications: true,
      lastLoginAt: true,
      createdAt: true
    }
  });

  return NextResponse.json({ data: users });
}

export async function POST(request: Request) {
  const user = await getSessionUser();
  if (!user || user.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Super Admin access required' }, { status: 403 });
  }

  const parsed = createStaffSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid staff user data' }, { status: 400 });
  }

  const existing = await prisma.user.findFirst({
    where: {
      OR: [
        { username: parsed.data.username },
        ...(parsed.data.email ? [{ email: parsed.data.email }] : [])
      ]
    }
  });
  if (existing) {
    return NextResponse.json({ error: 'Username or email already exists' }, { status: 409 });
  }

  const passwordHash = await argon2.hash(parsed.data.password);
  const created = await prisma.user.create({
    data: {
      username: parsed.data.username,
      passwordHash,
      name: parsed.data.name,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      role: parsed.data.role,
      isActive: true
    },
    select: {
      id: true,
      username: true,
      name: true,
      phone: true,
      email: true,
      role: true,
      isActive: true,
      createdAt: true
    }
  });

  return NextResponse.json({ data: created }, { status: 201 });
}
