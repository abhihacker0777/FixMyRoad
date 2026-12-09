import { z } from 'zod';

export const HAZARD_CATEGORIES = [
  'POTHOLE',
  'CRACK',
  'WATERLOGGING',
  'BROKEN_SURFACE',
  'CAVE_IN'
] as const;
export const HAZARD_SEVERITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const;
export const COMPLAINT_STATUSES = [
  'SUBMITTED',
  'VERIFIED',
  'IN_PROGRESS',
  'ESCALATED',
  'RESOLVED',
  'REJECTED'
] as const;

export const complaintInputSchema = z.object({
  category: z.enum(HAZARD_CATEGORIES),
  severity: z.enum(HAZARD_SEVERITIES).default('MEDIUM'),
  address: z.string().trim().min(5, 'Enter a clear street or landmark address.').max(240),
  description: z
    .string()
    .trim()
    .min(10, 'Describe the road issue in at least 10 characters.')
    .max(1500),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  photoPath: z.string().max(260).optional().default(''),
  turnstileToken: z.string().max(2048).optional()
});

export type ComplaintInput = z.infer<typeof complaintInputSchema>;

export const complaintStatusUpdateSchema = z.object({
  status: z.enum(COMPLAINT_STATUSES),
  resolutionRemarks: z.string().trim().max(1000).optional(),
  resolutionPhotoPath: z.string().max(260).optional()
});

export const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional()
});

const SLA_HOURS: Record<(typeof HAZARD_SEVERITIES)[number], number> = {
  CRITICAL: 24,
  HIGH: 48,
  MEDIUM: 72,
  LOW: 120
};

export function computeSlaDeadline(
  severity: (typeof HAZARD_SEVERITIES)[number],
  from = new Date()
): string {
  const hours = SLA_HOURS[severity] ?? 72;
  return new Date(from.getTime() + hours * 3_600_000).toISOString();
}

export function generateComplaintCode(): string {
  const suffix = crypto.randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase();
  return `FMR-${suffix}`;
}

export type DevComplaintRecord = ComplaintInput & {
  id: string;
  complaintCode: string;
  status: (typeof COMPLAINT_STATUSES)[number];
  slaDeadline: string;
  createdAt: string;
};

const devComplaints = new Map<string, DevComplaintRecord>();

export function saveDevComplaint(input: ComplaintInput): DevComplaintRecord {
  const record: DevComplaintRecord = {
    ...input,
    id: crypto.randomUUID(),
    complaintCode: generateComplaintCode(),
    status: 'SUBMITTED',
    slaDeadline: computeSlaDeadline(input.severity),
    createdAt: new Date().toISOString()
  };
  devComplaints.set(record.complaintCode, record);
  return record;
}

export function getDevComplaint(code: string): DevComplaintRecord | null {
  return devComplaints.get(code.toUpperCase()) ?? null;
}

export function listDevComplaints(): DevComplaintRecord[] {
  return Array.from(devComplaints.values()).reverse();
}
