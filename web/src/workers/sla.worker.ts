import { Worker } from 'bullmq';
import IORedis from 'ioredis';
import { createClient } from '@supabase/supabase-js';
import { env } from '../lib/env';
import { logEvent } from '../lib/request-context';

export async function processSlaEscalation(data: {
  complaintId: string;
  complaintCode: string;
  deadline: string;
}) {
  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SECRET_KEY) {
    logEvent('sla.worker.skipped', { reason: 'supabase_unconfigured', ...data });
    return { escalated: false };
  }
  const supabase = createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY);
  const { data: complaint, error } = await supabase
    .from('complaints')
    .select('id, status, sla_deadline')
    .eq('id', data.complaintId)
    .is('deleted_at', null)
    .maybeSingle();

  if (error || !complaint) {
    logEvent('sla.worker.missing', { complaintId: data.complaintId });
    return { escalated: false };
  }

  if (complaint.status === 'RESOLVED' || complaint.status === 'REJECTED') {
    return { escalated: false };
  }

  const nowIso = new Date().toISOString();
  await supabase
    .from('complaints')
    .update({ status: 'ESCALATED', escalated_at: nowIso, updated_at: nowIso })
    .eq('id', data.complaintId);

  await supabase.from('audit_logs').insert({
    complaint_id: data.complaintId,
    action: 'SLA_ESCALATED',
    metadata: { complaintCode: data.complaintCode, deadline: data.deadline, escalatedAt: nowIso }
  });

  logEvent('sla.worker.escalated', {
    complaintId: data.complaintId,
    complaintCode: data.complaintCode
  });
  return { escalated: true };
}

if (process.argv[1]?.endsWith('sla.worker.ts') && env.REDIS_URL) {
  const connection = new IORedis(env.REDIS_URL, { maxRetriesPerRequest: null });
  const worker = new Worker('fixmyroad-sla', (job) => processSlaEscalation(job.data), {
    connection
  });
  worker.on('failed', (job, err) => {
    logEvent('sla.worker.failed', { jobId: job?.id, error: err.message });
  });
  logEvent('sla.worker.started');
}
