import { NextResponse } from 'next/server';
import { listDevComplaints } from '@/lib/complaints';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ complaints: listDevComplaints() });
  }
  const { data } = await supabase
    .from('complaints')
    .select('id, complaint_code, address, category, severity, status, created_at')
    .is('deleted_at', null)
    .order('created_at', { ascending: false })
    .limit(100);
  return NextResponse.json({ complaints: data ?? [] });
}
