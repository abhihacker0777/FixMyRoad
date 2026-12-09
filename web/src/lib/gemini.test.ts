import { describe, expect, it } from 'vitest';
import { parseGeminiAnalysis } from './gemini';

describe('Gemini AI response validation', () => {
  it('parses valid fenced JSON road hazard analysis', () => {
    const parsed = parseGeminiAnalysis(`\`\`\`json
{
  "isRoadHazard": true,
  "hazardType": "POTHOLE",
  "severity": "HIGH",
  "confidenceScore": 92,
  "technicalSummary": "Deep asphalt cavity near lane center",
  "rejectionReason": null
}
\`\`\``);
    expect(parsed.isRoadHazard).toBe(true);
    expect(parsed.hazardType).toBe('POTHOLE');
    expect(parsed.confidenceScore).toBe(92);
  });

  it('rejects out-of-range confidence scores', () => {
    expect(() =>
      parseGeminiAnalysis(
        JSON.stringify({
          isRoadHazard: true,
          hazardType: 'POTHOLE',
          severity: 'HIGH',
          confidenceScore: 150,
          technicalSummary: 'Invalid score'
        })
      )
    ).toThrow();
  });
});
