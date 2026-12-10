import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCached, setCached } from '@/lib/redis';
import { getSessionUser } from '@/lib/session';

type RegionSummary = {
  state: string;
  district: string;
  total: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
};

export async function GET() {
  const user = await getSessionUser();
  if (!user) {
    return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
  }

  const cached = await getCached<{ regions: RegionSummary[] }>('summary:regions');
  if (cached) return NextResponse.json(cached);

  const complaints = await prisma.complaint.findMany({
    where: { deletedAt: null },
    select: {
      severity: true,
      jurisdiction: { select: { state: true, district: true } }
    }
  });

  const map = new Map<string, RegionSummary>();
  for (const c of complaints) {
    const state = c.jurisdiction?.state ?? 'Delhi';
    const district = c.jurisdiction?.district ?? 'New Delhi';
    const key = `${state}::${district}`;
    const entry = map.get(key) ?? {
      state,
      district,
      total: 0,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0
    };
    entry.total += 1;
    if (c.severity === 'CRITICAL') entry.critical += 1;
    else if (c.severity === 'HIGH') entry.high += 1;
    else if (c.severity === 'MEDIUM') entry.medium += 1;
    else entry.low += 1;
    map.set(key, entry);
  }

  const payload = { regions: Array.from(map.values()) };
  await setCached('summary:regions', payload, 60);
  return NextResponse.json(payload);
}
