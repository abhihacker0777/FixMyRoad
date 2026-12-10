import { z } from 'zod';

const optionalString = z.preprocess(
  (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
  z.string().min(1).optional()
);

const envSchema = z.object({
  DATABASE_URL: z.string().default('postgresql://postgres:postgres@localhost:5432/fixmyroad'),
  REDIS_URL: z.string().default('redis://localhost:6379'),
  AUTH_SECRET: z.string().default('fixmyroad-local-dev-secret-32-chars-minimum'),
  GMAIL_USER: optionalString,
  GMAIL_APP_PASSWORD: optionalString,
  GEMINI_API_KEY: optionalString,
  AI_SERVICE_URL: z.string().default('http://localhost:8001'),
  NEXT_PUBLIC_GOOGLE_MAPS_BROWSER_KEY: optionalString,
  NEXT_PUBLIC_TURNSTILE_SITE_KEY: optionalString,
  TURNSTILE_SECRET_KEY: optionalString,
  TURNSTILE_HOSTNAMES: z.string().default('localhost,127.0.0.1'),
  NEXT_PUBLIC_SENTRY_DSN: optionalString
});

export const env = envSchema.parse(process.env);
