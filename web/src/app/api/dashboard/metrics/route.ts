import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getCached, setCached } from '@/lib/cache';
import { listDevComplaints } from '@/lib/complaints';

export async function GET() {
  const cached = await getCached<Record<string, number>>('dashboard:metrics');
  if (cached) return NextResponse.json(cached);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const items = listDevComplaints();
    return NextResponse.json({
      total: items.length,
      resolved: items.filter((c) => c.status === 'RESOLVED').length,
      escalated: items.filter((c) => c.status === 'ESCALATED').length,
      critical: items.filter((c) => c.severity === 'CRITICAL').length
    });
  }

  const { data } = await supabase
    .from('complaints')
    .select('status, severity')
    .is('deleted_at', null);

  const rows = data ?? [];
  const metrics = {
    total: rows.length,
    resolved: rows.filter((r) => r.status === 'RESOLVED').length,
    escalated: rows.filter((r) => r.status === 'ESCALATED').length,
    critical: rows.filter((r) => r.severity === 'CRITICAL').length
  };
  await setCached('dashboard:metrics', metrics, 30);
  return NextResponse.json(metrics);
}
