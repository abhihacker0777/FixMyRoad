import { Queue } from 'bullmq';
import IORedis from 'ioredis';
import { env } from './env';

export function createSlaQueue() {
  if (!env.REDIS_URL) return null;
  const connection = new IORedis(env.REDIS_URL, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false
  });
  return { connection, queue: new Queue('fixmyroad-sla', { connection }) };
}

export async function enqueueSlaCheck(data: {
  complaintId: string;
  complaintCode: string;
  deadline: string;
}): Promise<boolean> {
  const result = createSlaQueue();
  if (!result) return false;
  try {
    await result.queue.add('sla_deadline_check', data, {
      jobId: `sla:${data.complaintId}`,
      delay: Math.max(0, new Date(data.deadline).getTime() - Date.now()),
      removeOnComplete: 1000,
      removeOnFail: 5000
    });
    return true;
  } finally {
    await result.queue.close();
    await result.connection.quit();
  }
}
