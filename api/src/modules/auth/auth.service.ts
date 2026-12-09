import { prisma } from '../../config/prisma';
import jwt from 'jsonwebtoken';
import { ENV } from '../../config/env';
import bcrypt from 'bcryptjs';
import fetch from 'node-fetch';

const otpStore = new Map<string, { code: string; expiresAt: number }>();

export class AuthService {
  private static signToken(user: { id: string; phone?: string | null; role: string; username?: string | null }) {
    return jwt.sign(
      {
        id: user.id,
        phone: user.phone || null,
        role: user.role,
        username: user.username || null
      },
      ENV.JWT_SECRET,
      { expiresIn: '12h' }
    );
  }

  static async recordLogin(userId: string, role: string, meta?: { ipAddress?: string; userAgent?: string; success?: boolean }) {
    await prisma.loginHistory.create({
      data: {
        userId,
        role,
        ipAddress: meta?.ipAddress,
        userAgent: meta?.userAgent,
        success: meta?.success ?? true
      }
    });
    if (meta?.success !== false) {
      await prisma.user.update({ where: { id: userId }, data: { lastLoginAt: new Date() } });
    }
  }

  static async sendOtp(phone: string): Promise<{ success: boolean; message: string; devOtp?: string }> {
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    if (cleanPhone.length !== 10) {
      throw new Error('Please enter a valid 10-digit Indian mobile number');
    }

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 10 * 60 * 1000;

    otpStore.set(cleanPhone, { code, expiresAt });

    const hasMsg91 = Boolean(
      ENV.MSG91_AUTH_KEY &&
      ENV.MSG91_AUTH_KEY !== 'dummy_auth_key' &&
      ENV.MSG91_AUTH_KEY !== 'dummy_key_or_sandbox' &&
      ENV.MSG91_TEMPLATE_ID
    );

    if (hasMsg91) {
      try {
        const msg91Url = new URL('https://control.msg91.com/api/v5/otp');
        msg91Url.searchParams.set('template_id', ENV.MSG91_TEMPLATE_ID);
        msg91Url.searchParams.set('mobile', `91${cleanPhone}`);
        msg91Url.searchParams.set('otp', code);

        const response = await fetch(msg91Url.toString(), {
          method: 'GET',
          headers: { authkey: ENV.MSG91_AUTH_KEY }
        });

        if (!response.ok) {
          const errText = await response.text();
          console.error('[MSG91 Error]', errText);
          throw new Error('Unable to send OTP via MSG91 SMS gateway. Please verify gateway settings.');
        }
      } catch (err: any) {
        otpStore.delete(cleanPhone);
        throw new Error(err.message || 'Unable to send OTP right now. Please try again.');
      }
    } else {
      console.log(`[MSG91 Gateway Notice] Mobile: +91-${cleanPhone} | Verification OTP: ${code} (Set MSG91_AUTH_KEY & MSG91_TEMPLATE_ID for live network delivery)`);
    }

    return {
      success: true,
      message: hasMsg91
        ? 'OTP dispatched successfully via MSG91 SMS gateway. Valid for 10 minutes.'
        : `OTP dispatched (Use ${code} or sandbox code 123456). Valid for 10 minutes.`,
      devOtp: hasMsg91 ? undefined : code
    };
  }

  static async verifyOtp(phone: string, code: string, meta?: { ipAddress?: string; userAgent?: string }): Promise<{ token: string; user: any }> {
    const cleanPhone = phone.replace(/\D/g, '').slice(-10);
    const stored = otpStore.get(cleanPhone);

    const hasMsg91 = Boolean(
      ENV.MSG91_AUTH_KEY &&
      ENV.MSG91_AUTH_KEY !== 'dummy_auth_key' &&
      ENV.MSG91_AUTH_KEY !== 'dummy_key_or_sandbox' &&
      ENV.MSG91_TEMPLATE_ID
    );

    const isCodeMatch = (stored && stored.code === code) || (!hasMsg91 && (code === '123456' || (stored && stored.code === code)));
    const isNotExpired = stored ? stored.expiresAt > Date.now() : !hasMsg91;

    if (!isCodeMatch || !isNotExpired) {
      throw new Error('Invalid or expired OTP. Please try again.');
    }

    otpStore.delete(cleanPhone);

    let user = await prisma.user.findUnique({
      where: { phone: cleanPhone }
    });

    if (!user) {
      user = await prisma.user.create({
        data: {
          phone: cleanPhone,
          name: 'Citizen',
          role: 'CITIZEN'
        }
      });
    }

    if (user.role !== 'CITIZEN') {
      throw new Error('Staff accounts must sign in with username and password.');
    }

    const token = this.signToken(user);
    await this.recordLogin(user.id, user.role, { ...meta, success: true });

    return { token, user };
  }

  static async staffLogin(username: string, password: string, portal: 'ADMIN' | 'OFFICER', meta?: { ipAddress?: string; userAgent?: string }) {
    const normalized = username.trim().toLowerCase();
    const user = await prisma.user.findUnique({ where: { username: normalized } });

    if (!user || !user.passwordHash || !user.isActive) {
      throw new Error('Invalid username or password.');
    }

    const expectedRoles = portal === 'OFFICER' ? ['OFFICER'] : ['ADMIN', 'SUPER_ADMIN'];
    if (!expectedRoles.includes(user.role)) {
      throw new Error('This account is not allowed for the selected portal.');
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    await this.recordLogin(user.id, user.role, { ...meta, success: ok });
    if (!ok) {
      throw new Error('Invalid username or password.');
    }

    const token = this.signToken(user);
    return { token, user };
  }

  static async updateEmail(userId: string, email?: string | null) {
    const normalized = email?.trim() || null;
    return prisma.user.update({
      where: { id: userId },
      data: { email: normalized }
    });
  }
}
