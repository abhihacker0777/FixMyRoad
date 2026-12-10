import { describe, expect, it } from 'vitest';
import { complaintCreateSchema } from '@/lib/validations/complaint';

describe('complaintCreateSchema', () => {
  it('validates a valid road grievance payload', () => {
    const result = complaintCreateSchema.safeParse({
      category: 'POTHOLE',
      severity: 'HIGH',
      roadCategory: 'ARTERIAL',
      address: 'Connaught Place Outer Circle, New Delhi',
      latitude: 28.6315,
      longitude: 77.2167
    });
    expect(result.success).toBe(true);
  });

  it('rejects short addresses', () => {
    const result = complaintCreateSchema.safeParse({
      category: 'POTHOLE',
      address: 'ab',
      latitude: 28.63,
      longitude: 77.21
    });
    expect(result.success).toBe(false);
  });
});
