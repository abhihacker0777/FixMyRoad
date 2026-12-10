import { z } from 'zod';

export const HAZARD_CATEGORIES = [
  'POTHOLE',
  'CRACK',
  'BROKEN_SURFACE',
  'WATERLOGGING',
  'CAVE_IN'
] as const;

export const HAZARD_SEVERITIES = ['CRITICAL', 'HIGH', 'MEDIUM', 'LOW'] as const;

export const ROAD_CATEGORIES = [
  'NATIONAL_HIGHWAY',
  'STATE_HIGHWAY',
  'ARTERIAL',
  'RESIDENTIAL'
] as const;

export const COMPLAINT_STATUSES = [
  'SUBMITTED',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'VERIFIED',
  'REJECTED'
] as const;

const SAFE_IMAGE_PATH_REGEX = /^(?:\/logo\.png|\/uploads\/[a-zA-Z0-9._-]+)$/;

export const complaintCreateSchema = z.object({
  category: z.enum(HAZARD_CATEGORIES),
  severity: z.enum(HAZARD_SEVERITIES).default('HIGH'),
  roadCategory: z.enum(ROAD_CATEGORIES).default('ARTERIAL'),
  address: z.string().trim().min(5, 'Enter a clear street or landmark address.').max(240),
  pincode: z.string().trim().max(12).optional().default(''),
  description: z.string().trim().max(1500).optional().default(''),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  photoUrl: z
    .string()
    .min(1)
    .max(500)
    .regex(SAFE_IMAGE_PATH_REGEX, 'Invalid photo path.')
    .default('/logo.png'),
  turnstileToken: z.string().max(2048).optional()
});

export type ComplaintCreateInput = z.infer<typeof complaintCreateSchema>;

export const complaintStatusSchema = z.object({
  status: z.enum(COMPLAINT_STATUSES),
  resolutionRemarks: z.string().trim().max(1000).optional(),
  resolutionPhotoUrl: z
    .string()
    .max(500)
    .regex(SAFE_IMAGE_PATH_REGEX, 'Invalid photo path.')
    .optional()
});

export const feedbackSchema = z.object({
  rating: z.number().int().min(1).max(5),
  comment: z.string().trim().max(500).optional(),
  verified: z.boolean().optional()
});
