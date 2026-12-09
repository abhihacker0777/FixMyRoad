import { Router, Request, Response, NextFunction } from 'express';
import { ComplaintsService } from './complaints.service';
import { requireAuth, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { prisma } from '../../config/prisma';
import { z } from 'zod';

const router = Router();

const createComplaintSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  address: z.string().min(3),
  pincode: z.string().optional(),
  category: z.string().default('POTHOLE'),
  severity: z.string().default('MEDIUM'),
  roadCategory: z.string().default('ARTERIAL'),
  description: z.string().optional(),
  photoUrl: z.string(),
  blurredPhotoUrl: z.string().optional()
});

/**
 * Citizen complaint submission (Authentication with Phone is Mandatory)
 */
router.post('/', requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const data = createComplaintSchema.parse(req.body);
    const result = await ComplaintsService.createComplaint({
      ...data,
      userId: req.user!.id
    });
    res.status(201).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

/**
 * Get grievances filed by the currently authenticated citizen
 */
router.get('/my', requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const complaints = await prisma.complaint.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      include: {
        authority: true
      }
    });
    res.json({ success: true, data: complaints });
  } catch (err) {
    next(err);
  }
});

/**
 * Track complaint by official reference number
 */
router.get('/track/:code', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { code } = req.params;
    const complaint = await ComplaintsService.getComplaintByCode(code);
    res.json({ success: true, data: complaint });
  } catch (err) {
    next(err);
  }
});

/**
 * Filtered list of complaints (Internal & Dashboards)
 */
router.get('/', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { status, authorityId, category, search, page, limit, tier } = req.query;
    const result = await ComplaintsService.listComplaints({
      status: status as string,
      authorityId: authorityId as string,
      category: category as string,
      search: search as string,
      tier: tier as string,
      page: page ? parseInt(page as string, 10) : 1,
      limit: limit ? parseInt(limit as string, 10) : 20
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

/**
 * Force escalate (Staff only)
 */
router.post('/:id/escalate', requireAuth, requireRole('OFFICER', 'ADMIN', 'SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    const result = await ComplaintsService.forceEscalateComplaint(
      id,
      reason || `Manual / SLA Timeout Trigger: Grievance escalated to State Authority`
    );
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

/**
 * Public road safety heatmap
 */
router.get('/heatmap', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const points = await prisma.complaint.findMany({
      select: {
        id: true,
        complaintCode: true,
        latitude: true,
        longitude: true,
        category: true,
        severity: true,
        status: true,
        address: true,
        createdAt: true
      }
    });
    res.json({ success: true, data: points });
  } catch (err) {
    next(err);
  }
});

/**
 * Update complaint status (Staff only)
 */
router.patch('/:id/status', requireAuth, requireRole('OFFICER', 'ADMIN', 'SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { status, resolutionPhotoUrl, resolutionRemarks } = req.body;
    const updated = await ComplaintsService.updateStatus(id, {
      status,
      resolutionPhotoUrl,
      resolutionRemarks,
      actorName: req.user?.username || req.user?.phone || 'Field Officer',
      actorType: req.user?.role || 'OFFICER'
    });
    res.json({ success: true, data: updated });
  } catch (err) {
    next(err);
  }
});

/**
 * Citizen feedback on resolution
 */
router.post('/:id/feedback', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { id } = req.params;
    const { rating, feedback, verified } = req.body;
    const result = await ComplaintsService.citizenFeedback(id, {
      rating: Number(rating),
      feedback,
      verified: Boolean(verified)
    });
    res.json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
});

export const complaintsRouter = router;
