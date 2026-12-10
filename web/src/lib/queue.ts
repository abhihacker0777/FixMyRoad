import { Queue } from 'bullmq';
import { env } from './env';

let slaQueue: Queue | null = null;

export function getSlaQueue(): Queue | null {
  if (process.env.NODE_ENV === 'test') return null;
  if (!slaQueue) {
    slaQueue = new Queue('sla-escalation', {
      connection: { url: env.REDIS_URL }
    });
  }
  return slaQueue;
}

export async function enqueueSlaCheck(payload: {
  complaintId: string;
  complaintCode: string;
  slaDeadline: string;
}): Promise<void> {
  const queue = getSlaQueue();
  if (!queue) return;
  const delay = Math.max(0, new Date(payload.slaDeadline).getTime() - Date.now());
  await queue.add('check-sla', payload, {
    delay,
    removeOnComplete: true,
    attempts: 3
  });
}
