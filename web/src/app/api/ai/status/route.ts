import { NextResponse } from 'next/server';
import { env } from '@/lib/env';

export async function GET() {
  let aiServiceHealthy = false;
  if (env.AI_SERVICE_URL) {
    try {
      const res = await fetch(`${env.AI_SERVICE_URL}/health`, {
        signal: AbortSignal.timeout(3_000)
      });
      aiServiceHealthy = res.ok;
    } catch {
      aiServiceHealthy = false;
    }
  }
  return NextResponse.json({
    geminiConfigured: Boolean(env.GEMINI_API_KEY),
    aiServiceConfigured: Boolean(env.AI_SERVICE_URL),
    aiServiceHealthy
  });
}
