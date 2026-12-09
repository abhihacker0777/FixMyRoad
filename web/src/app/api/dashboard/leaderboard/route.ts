import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ resolutionRate: 0, total: 0 });
  }
  const { data } = await supabase.from('complaints').select('status').is('deleted_at', null);
  const rows = data ?? [];
  const resolved = rows.filter((r) => r.status === 'RESOLVED').length;
  return NextResponse.json({
    total: rows.length,
    resolved,
    resolutionRate: rows.length ? Math.round((resolved / rows.length) * 100) : 0
  });
}
