import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { getCached, setCached } from '@/lib/cache';
import { listDevComplaints } from '@/lib/complaints';

export async function GET() {
  const cached = await getCached<{ points: unknown[] }>('heatmap');
  if (cached) return NextResponse.json(cached);

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const points = listDevComplaints().map((c) => ({
      latitude: c.latitude,
      longitude: c.longitude,
      severity: c.severity,
      category: c.category
    }));
    return NextResponse.json({ points });
  }

  const { data } = await supabase
    .from('complaints')
    .select('latitude, longitude, severity, category')
    .is('deleted_at', null)
    .limit(500);
  const payload = { points: data ?? [] };
  await setCached('heatmap', payload, 60);
  return NextResponse.json(payload);
}
