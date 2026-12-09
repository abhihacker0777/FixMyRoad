import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    openapi: '3.1.0',
    info: {
      title: 'FixMyRoad API',
      version: '2.0.0',
      description:
        'Civic road-hazard reporting, tracking, uploads, AI classification, and SLA escalation API.'
    },
    paths: {
      '/api/health': { get: { summary: 'Health check for app and Redis' } },
      '/api/complaints': {
        get: { summary: 'List complaints' },
        post: { summary: 'Submit a new road complaint' }
      },
      '/api/complaints/{id}/status': { patch: { summary: 'Staff status update' } },
      '/api/complaints/{id}/feedback': { post: { summary: 'Citizen resolution feedback' } },
      '/api/complaints/heatmap': { get: { summary: 'Cached hazard heatmap coordinates' } },
      '/api/track/{code}': { get: { summary: 'Track complaint by code' } },
      '/api/uploads/sign': { post: { summary: 'Create signed Supabase Storage upload URL' } },
      '/api/ai/analyze': { post: { summary: 'Analyze road image with Gemini' } },
      '/api/webhooks': { post: { summary: 'Signed webhook receiver for external events' } }
    }
  });
}
