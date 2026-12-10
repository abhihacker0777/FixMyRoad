import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { env } from './env';

export const aiAnalysisSchema = z.object({
  hazardType: z.enum(['POTHOLE', 'CRACK', 'WATERLOGGING', 'BROKEN_SURFACE', 'CAVE_IN']),
  severity: z.enum(['CRITICAL', 'HIGH', 'MEDIUM', 'LOW']),
  confidence: z.number().min(0).max(1),
  technicalSummary: z.string().min(5).max(500)
});

export type AiAnalysis = z.infer<typeof aiAnalysisSchema>;

export async function analyzeRoadImage(file: File): Promise<AiAnalysis> {
  if (!env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not configured');
  }
  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  const bytes = Buffer.from(await file.arrayBuffer()).toString('base64');

  const response = await ai.models.generateContent({
    model: 'gemini-3.5-flash-lite',
    contents: [
      {
        role: 'user',
        parts: [
          {
            inlineData: {
              mimeType: file.type,
              data: bytes
            }
          },
          {
            text: 'Classify this road hazard image as JSON with keys: hazardType (POTHOLE|CRACK|WATERLOGGING|BROKEN_SURFACE|CAVE_IN), severity (CRITICAL|HIGH|MEDIUM|LOW), confidence (0-1), technicalSummary (short sentence).'
          }
        ]
      }
    ],
    config: {
      responseMimeType: 'application/json'
    }
  });

  const text = response.text ?? '{}';
  return aiAnalysisSchema.parse(JSON.parse(text));
}
