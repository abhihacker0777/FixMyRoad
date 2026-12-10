import { Worker } from 'bullmq';
import { env } from '../lib/env';
import { logger } from '../lib/logger';
import { prisma } from '../lib/prisma';

const worker = new Worker<{ complaintId: string; complaintCode: string }>(
  'sla-escalation',
  async (job) => {
    const complaint = await prisma.complaint.findUnique({
      where: { id: job.data.complaintId }
    });
    if (!complaint || complaint.status === 'RESOLVED' || complaint.status === 'VERIFIED') {
      return;
    }
    if (complaint.slaDeadline > new Date()) {
      return;
    }

    const nextLevel = Math.min(complaint.escalationLevel + 1, 3);
    const titles = [
      'Junior Engineer',
      'Assistant Executive Engineer',
      'Superintending Engineer',
      'Chief Engineer'
    ];

    await prisma.$transaction([
      prisma.complaint.update({
        where: { id: complaint.id },
        data: { slaBreached: true, escalationLevel: nextLevel }
      }),
      prisma.escalationLog.create({
        data: {
          complaintId: complaint.id,
          fromLevel: complaint.escalationLevel,
          toLevel: nextLevel,
          reason: 'SLA deadline exceeded',
          escalatedToTitle: titles[nextLevel] ?? 'Chief Engineer'
        }
      }),
      prisma.auditLog.create({
        data: {
          complaintId: complaint.id,
          action: 'ESCALATED',
          actorType: 'SYSTEM',
          details: `Auto-escalated to level ${nextLevel}`
        }
      })
    ]);

    logger.info({ complaintCode: complaint.complaintCode, nextLevel }, 'SLA escalation triggered');
  },
  {
    connection: { url: env.REDIS_URL }
  }
);

worker.on('failed', (job, err) => {
  logger.error({ jobId: job?.id, err: err.message }, 'SLA worker job failed');
});
