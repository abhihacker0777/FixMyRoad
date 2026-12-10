import { env } from './env';

export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp?: string,
  expectedAction = 'report'
): Promise<boolean> {
  if (!env.TURNSTILE_SECRET_KEY) return process.env.NODE_ENV !== 'production';
  if (typeof token !== 'string' || token.length === 0 || token.length > 2048) return false;

  const allowedHosts = new Set(
    env.TURNSTILE_HOSTNAMES.split(',')
      .map((h) => h.trim())
      .filter(Boolean)
  );
  if (allowedHosts.size === 0) return false;

  try {
    const body = new URLSearchParams({
      secret: env.TURNSTILE_SECRET_KEY,
      response: token
    });
    if (remoteIp && remoteIp !== 'local') {
      body.set('remoteip', remoteIp);
    }
    const response = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
      signal: AbortSignal.timeout(10_000)
    });
    if (!response.ok) return false;
    const payload = (await response.json()) as {
      success?: boolean;
      action?: string;
      hostname?: string;
    };
    return (
      payload.success === true &&
      (!payload.action || payload.action === expectedAction) &&
      typeof payload.hostname === 'string' &&
      allowedHosts.has(payload.hostname)
    );
  } catch {
    return false;
  }
}
