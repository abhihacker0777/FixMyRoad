import { Router, Request, Response, NextFunction } from 'express';
import { AuthService } from './auth.service';
import { requireAuth, requireRole, AuthenticatedRequest } from '../../middleware/auth';
import { z } from 'zod';
import { prisma } from '../../config/prisma';
import bcrypt from 'bcryptjs';

const router = Router();

const sendOtpSchema = z.object({
  phone: z.string().min(10)
});

const verifyOtpSchema = z.object({
  phone: z.string().min(10),
  code: z.string().length(6)
});

const staffLoginSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(6),
  portal: z.enum(['ADMIN', 'OFFICER'])
});

const emailSchema = z.object({
  email: z.string().email().optional().nullable()
});

const createStaffSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(8),
  name: z.string().min(2),
  phone: z.string().min(10).optional().nullable(),
  email: z.string().email().optional().nullable(),
  role: z.enum(['OFFICER', 'ADMIN', 'SUPER_ADMIN'])
});

const updateEmailSchema = z.object({
  email: z.string().email().optional().nullable()
});

const updateStatusSchema = z.object({
  isActive: z.boolean()
});

const resetPasswordSchema = z.object({
  password: z.string().min(8)
});

// Citizen OTP Endpoints (MSG91)
router.post('/send-otp', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { phone } = sendOtpSchema.parse(req.body);
    const result = await AuthService.sendOtp(phone);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

router.post('/verify-otp', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { phone, code } = verifyOtpSchema.parse(req.body);
    const result = await AuthService.verifyOtp(phone, code, {
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// Staff Authentication (State Login & Local Officer)
router.post('/staff-login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { username, password, portal } = staffLoginSchema.parse(req.body);
    const result = await AuthService.staffLogin(username, password, portal, {
      ipAddress: req.ip,
      userAgent: req.get('user-agent')
    });
    res.json({ success: true, ...result });
  } catch (err) {
    next(err);
  }
});

// Current User Profile & Settings
router.get('/me', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  res.json({
    success: true,
    user
  });
});

router.patch('/me/email', requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { email } = emailSchema.parse(req.body);
    const user = await AuthService.updateEmail(req.user!.id, email);
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

router.patch('/me/settings', requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const body = z.object({ emailNotifications: z.boolean().optional() }).parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.user!.id },
      data: { emailNotifications: body.emailNotifications }
    });
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

router.get('/me/login-history', requireAuth, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const history = await prisma.loginHistory.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
    res.json({ success: true, data: history });
  } catch (err) {
    next(err);
  }
});

// Super Admin Management Endpoints
router.get('/admin/users', requireAuth, requireRole('SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const users = await prisma.user.findMany({
      where: { role: { in: ['OFFICER', 'ADMIN', 'SUPER_ADMIN'] } },
      select: {
        id: true,
        username: true,
        name: true,
        phone: true,
        email: true,
        role: true,
        isActive: true,
        emailNotifications: true,
        lastLoginAt: true,
        createdAt: true,
        loginHistory: { orderBy: { createdAt: 'desc' }, take: 5 },
        passwordResets: { orderBy: { createdAt: 'desc' }, take: 3 }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
});

router.post('/admin/users', requireAuth, requireRole('SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const body = createStaffSchema.parse(req.body);
    const cleanPhone = body.phone ? body.phone.replace(/\D/g, '').slice(-10) : null;
    const user = await prisma.user.create({
      data: {
        username: body.username.trim().toLowerCase(),
        passwordHash: await bcrypt.hash(body.password, 12),
        name: body.name,
        phone: cleanPhone || null,
        email: body.email ? body.email.trim().toLowerCase() : null,
        role: body.role
      }
    });
    res.status(201).json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

// Update Email for an Admin or Officer (Super Admin capability)
router.patch('/admin/users/:id/email', requireAuth, requireRole('SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { email } = updateEmailSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { email: email ? email.trim().toLowerCase() : null }
    });
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

// Toggle Active / Inactive Status (Super Admin capability)
router.patch('/admin/users/:id/status', requireAuth, requireRole('SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { isActive } = updateStatusSchema.parse(req.body);
    const user = await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive }
    });
    res.json({ success: true, user });
  } catch (err) {
    next(err);
  }
});

// Password Reset (Super Admin capability)
router.patch('/admin/users/:id/password', requireAuth, requireRole('SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { password } = resetPasswordSchema.parse(req.body);
    await prisma.user.update({
      where: { id: req.params.id },
      data: { passwordHash: await bcrypt.hash(password, 12) }
    });
    await prisma.passwordResetLog.create({
      data: { userId: req.params.id, resetBy: req.user!.id }
    });
    res.json({ success: true, message: 'Password reset recorded successfully.' });
  } catch (err) {
    next(err);
  }
});

// Get User Login History (Super Admin capability)
router.get('/admin/users/:id/login-history', requireAuth, requireRole('SUPER_ADMIN'), async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const logs = await prisma.loginHistory.findMany({
      where: { userId: req.params.id },
      orderBy: { createdAt: 'desc' },
      take: 50
    });
    res.json({ success: true, data: logs });
  } catch (err) {
    next(err);
  }
});

export const authRouter = router;
