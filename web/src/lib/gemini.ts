import { GoogleGenAI } from '@google/genai';
import { z } from 'zod';
import { env } from './env';
import { HAZARD_CATEGORIES, HAZARD_SEVERITIES } from './complaints';

export const analysisSchema = z.object({
  isRoadHazard: z.boolean(),
  hazardType: z.enum(HAZARD_CATEGORIES),
  severity: z.enum(HAZARD_SEVERITIES),
  confidenceScore: z.number().min(0).max(100),
  technicalSummary: z.string().min(1).max(500),
  rejectionReason: z.string().nullable().optional()
});

export type RoadAnalysis = z.infer<typeof analysisSchema>;

export function parseGeminiAnalysis(rawText: string): RoadAnalysis {
  const cleaned = rawText
    .replace(/^```json\s*/i, '')
    .replace(/\s*```$/, '')
    .trim();
  return analysisSchema.parse(JSON.parse(cleaned));
}

export async function analyzeWithGemini(file: File): Promise<RoadAnalysis | null> {
  if (!env.GEMINI_API_KEY) return null;
  const ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
  const bytes = Buffer.from(await file.arrayBuffer()).toString('base64');
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
      {
        text: 'Classify this road image. Return JSON only with keys isRoadHazard boolean, hazardType one of POTHOLE CRACK WATERLOGGING BROKEN_SURFACE CAVE_IN, severity one of CRITICAL HIGH MEDIUM LOW, confidenceScore 0-100, technicalSummary string, rejectionReason string or null.'
      },
      { inlineData: { mimeType: file.type, data: bytes } }
    ],
    config: { responseMimeType: 'application/json', temperature: 0.1 }
  });
  const text = response.text;
  if (!text) throw new Error('Gemini returned no analysis');
  return parseGeminiAnalysis(text);
}
