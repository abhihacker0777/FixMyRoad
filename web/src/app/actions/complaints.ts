'use server';

import { revalidatePath } from 'next/cache';
import {
  complaintInputSchema,
  complaintStatusUpdateSchema,
  computeSlaDeadline,
  generateComplaintCode,
  saveDevComplaint
} from '@/lib/complaints';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { requireStaffUser } from '@/lib/supabase/authorization';
import { enqueueSlaCheck } from '@/lib/queue';

export async function createComplaintAction(rawInput: unknown) {
  const parsed = complaintInputSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false as const, error: 'Invalid complaint details' };
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    if (process.env.NODE_ENV === 'production') {
      return { ok: false as const, error: 'Database is not configured' };
    }
    const devRecord = saveDevComplaint(parsed.data);
    revalidatePath('/track');
    return { ok: true as const, complaintCode: devRecord.complaintCode };
  }

  const {
    data: { user }
  } = await supabase.auth.getUser();
  if (!user) {
    return { ok: false as const, error: 'Authentication required' };
  }

  const complaintCode = generateComplaintCode();
  const slaDeadline = computeSlaDeadline(parsed.data.severity);
  const { data, error } = await supabase
    .from('complaints')
    .insert({
      complaint_code: complaintCode,
      user_id: user.id,
      category: parsed.data.category,
      severity: parsed.data.severity,
      address: parsed.data.address,
      description: parsed.data.description,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      photo_path: parsed.data.photoPath || null,
      sla_deadline: slaDeadline
    })
    .select('id, complaint_code')
    .single();

  if (error || !data) {
    return { ok: false as const, error: 'Could not save complaint' };
  }

  await enqueueSlaCheck({
    complaintId: data.id,
    complaintCode,
    deadline: slaDeadline
  }).catch(() => false);

  revalidatePath('/track');
  revalidatePath('/admin');
  return { ok: true as const, complaintCode: data.complaint_code };
}

export async function updateComplaintStatusAction(complaintId: string, rawInput: unknown) {
  const parsed = complaintStatusUpdateSchema.safeParse(rawInput);
  if (!parsed.success) {
    return { ok: false as const, error: 'Invalid status update' };
  }
  const { supabase, user, error } = await requireStaffUser();
  if (error || !supabase || !user) {
    return { ok: false as const, error: error ?? 'Unauthorized' };
  }

  const nowIso = new Date().toISOString();
  const { error: updateError } = await supabase
    .from('complaints')
    .update({
      status: parsed.data.status,
      resolution_remarks: parsed.data.resolutionRemarks ?? null,
      resolution_photo_path: parsed.data.resolutionPhotoPath ?? null,
      resolved_at: parsed.data.status === 'RESOLVED' ? nowIso : null,
      updated_at: nowIso
    })
    .eq('id', complaintId)
    .is('deleted_at', null);

  if (updateError) {
    return { ok: false as const, error: 'Update failed' };
  }

  await supabase.from('audit_logs').insert({
    complaint_id: complaintId,
    actor_id: user.id,
    action: 'STATUS_UPDATED',
    metadata: { status: parsed.data.status }
  });

  revalidatePath('/admin');
  revalidatePath('/authority');
  return { ok: true as const };
}
