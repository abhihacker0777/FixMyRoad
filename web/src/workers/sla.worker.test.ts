import { describe, expect, it } from 'vitest';
import { processSlaEscalation } from './sla.worker';

describe('sla.worker', () => {
  it('skips escalation cleanly when Supabase is not configured', async () => {
    const result = await processSlaEscalation({
      complaintId: '00000000-0000-0000-0000-000000000001',
      complaintCode: 'FMR-SLA001',
      deadline: new Date().toISOString()
    });
    expect(result).toEqual({ escalated: false });
  });
});
