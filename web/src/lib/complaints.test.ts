import { describe, expect, it } from 'vitest';
import { complaintInputSchema, computeSlaDeadline, generateComplaintCode } from './complaints';

describe('complaints domain helpers', () => {
  it('validates valid complaint input and rejects short descriptions', () => {
    const valid = complaintInputSchema.safeParse({
      category: 'POTHOLE',
      severity: 'HIGH',
      address: 'MG Road near Metro Gate 2',
      description: 'Deep pothole causing traffic slowdown and two-wheeler skids.',
      latitude: 28.6139,
      longitude: 77.209
    });
    expect(valid.success).toBe(true);

    const invalid = complaintInputSchema.safeParse({
      category: 'POTHOLE',
      address: 'A',
      description: 'Short',
      latitude: 200,
      longitude: 77.209
    });
    expect(invalid.success).toBe(false);
  });

  it('computes SLA deadlines by severity and generates FMR codes', () => {
    const base = new Date('2026-01-01T00:00:00.000Z');
    expect(computeSlaDeadline('CRITICAL', base)).toBe('2026-01-02T00:00:00.000Z');
    expect(computeSlaDeadline('HIGH', base)).toBe('2026-01-03T00:00:00.000Z');
    expect(computeSlaDeadline('MEDIUM', base)).toBe('2026-01-04T00:00:00.000Z');
    expect(generateComplaintCode()).toMatch(/^FMR-[A-Z0-9]{6}$/);
  });
});
