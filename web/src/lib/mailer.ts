import nodemailer from 'nodemailer';
import { env } from './env';
import { logger } from './logger';

export async function sendOtpEmail(email: string, otp: string): Promise<{ delivered: boolean }> {
  if (!env.GMAIL_USER || !env.GMAIL_APP_PASSWORD) {
    logger.info({ event: 'auth.otp.dev_preview', email }, 'SMTP not configured; OTP generated');
    return { delivered: false };
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: env.GMAIL_USER,
      pass: env.GMAIL_APP_PASSWORD
    }
  });

  await transporter.sendMail({
    from: `"FixMyRoad | सड़क प्रहरी" <${env.GMAIL_USER}>`,
    to: email,
    subject: 'FixMyRoad Portal — 6-Digit Verification OTP',
    text: `Your FixMyRoad verification code is ${otp}. It expires in 10 minutes.`,
    html: `<p>Your <strong>FixMyRoad | सड़क प्रहरी</strong> verification code is:</p><h2>${otp}</h2><p>This code expires in 10 minutes.</p>`
  });

  return { delivered: true };
}
