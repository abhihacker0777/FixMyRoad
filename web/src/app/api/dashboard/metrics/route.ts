import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const [total, resolved, critical] = await Promise.all([
      prisma.complaint.count({ where: { deletedAt: null } }),
      prisma.complaint.count({
        where: { deletedAt: null, status: { in: ['RESOLVED', 'VERIFIED'] } }
      }),
      prisma.complaint.count({
        where: {
          deletedAt: null,
          severity: 'CRITICAL',
          status: { notIn: ['RESOLVED', 'VERIFIED'] }
        }
      })
    ]);

    const slaCompliancePercent = total > 0 ? Math.round((resolved / total) * 100) : 100;
    return NextResponse.json({ total, resolved, critical, slaCompliancePercent });
  } catch {
    return NextResponse.json({ total: 0, resolved: 0, critical: 0, slaCompliancePercent: 100 });
  }
}
