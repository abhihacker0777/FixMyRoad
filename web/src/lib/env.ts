import { z } from 'zod';

const optionalString = z.preprocess(
  (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
  z.string().min(1).optional()
);

const DEV_AUTH_SECRET = 'fixmyroad-local-dev-secret-32-chars-minimum';

const envSchema = z
  .object({
    DATABASE_URL: z.string().default('postgresql://postgres:postgres@localhost:5432/fixmyroad'),
    REDIS_URL: z.string().default('redis://localhost:6379'),
    AUTH_SECRET: z.string().default(DEV_AUTH_SECRET),
    GMAIL_USER: optionalString,
    GMAIL_APP_PASSWORD: optionalString,
    GEMINI_API_KEY: optionalString,
    AI_SERVICE_URL: z.string().default('http://localhost:8001'),
    NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY: optionalString,
    NEXT_PUBLIC_TURNSTILE_SITE_KEY: optionalString,
    TURNSTILE_SECRET_KEY: optionalString,
    TURNSTILE_HOSTNAMES: z.string().default('localhost,127.0.0.1'),
    NEXT_PUBLIC_SENTRY_DSN: optionalString
  })
  .superRefine((data, ctx) => {
    const isProdRuntime =
      process.env.NODE_ENV === 'production' && process.env.NEXT_PHASE !== 'phase-production-build';
    if (isProdRuntime && (data.AUTH_SECRET.length < 32 || data.AUTH_SECRET === DEV_AUTH_SECRET)) {
      ctx.addIssue({
        code: 'custom',
        path: ['AUTH_SECRET'],
        message: 'AUTH_SECRET must be at least 32 characters and not the dev default in production.'
      });
    }
  });

export const env = envSchema.parse(process.env);
