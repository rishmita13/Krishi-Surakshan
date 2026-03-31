
'use server';
/**
 * @fileOverview A professional Genkit flow for detecting crop pests.
 * Broadened to identify thousands of specific species accurately without category forcing.
 * Updated to provide prioritized treatments for a farmer-first UX.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const PestDetectionInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a crop, leaf, or insect, as a data URI that must include a MIME type and use Base64 encoding."
    ),
});
export type PestDetectionInput = z.infer<typeof PestDetectionInputSchema>;

const BoundingBoxSchema = z.object({
  ymin: z.number(),
  xmin: z.number(),
  ymax: z.number(),
  xmax: z.number(),
  label: z.string(),
});

const PestDetectionOutputSchema = z.object({
  crop: z.string().describe('The name of the crop detected.'),
  pestName: z.string().describe('The common name of the identified pest.'),
  scientificName: z.string().describe('The Latin/Scientific name.'),
  confidence: z.string().describe('Confidence percentage.'),
  damageLevel: z.enum(['Low', 'Moderate', 'High']).describe('Severity of the damage.'),
  affectedArea: z.string().describe('Estimated percentage of area affected (e.g., 20%).'),
  description: z.string().describe('A brief description of the pest.'),
  actions: z.object({
    best: z.string().describe('The single best organic or safest treatment.'),
    second: z.string().describe('The second best alternative method.'),
    emergency: z.string().describe('Strong chemical option for severe cases only.'),
  }).describe('Prioritized treatment options.'),
  treatment: z.object({
    organic: z.array(z.string()),
    chemical: z.array(z.string()),
  }),
  prevention: z.array(z.string()).describe('Long-term prevention tips.'),
  boundingBoxes: z.array(BoundingBoxSchema).describe('Coordinates for visual highlighting.'),
});
export type PestDetectionOutput = z.infer<typeof PestDetectionOutputSchema>;

export async function detectPest(input: PestDetectionInput): Promise<PestDetectionOutput> {
  return pestDetectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'pestDetectionPrompt',
  input: { schema: PestDetectionInputSchema },
  output: { schema: PestDetectionOutputSchema },
  prompt: `You are a world-class Agricultural Entomologist. Analyze the image and provide a farmer-first diagnostic report.

Task:
1. Identify Species: Find the exact common and scientific name.
2. Prioritize Actions: Instead of just listing methods, provide:
   - "Best Option": Usually organic or safest (e.g., Neem oil).
   - "Second Option": Alternative manual or biological method.
   - "Emergency": The strongest chemical option for severe infestations.
3. Severity: Assess if it is Low, Moderate, or High. Estimate "affectedArea" percentage.
4. Highlights: Provide precise bounding boxes for every insect or damaged spot.

Photo: {{media url=photoDataUri}}`,
});

const pestDetectionFlow = ai.defineFlow(
  {
    name: 'pestDetectionFlow',
    inputSchema: PestDetectionInputSchema,
    outputSchema: PestDetectionOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
