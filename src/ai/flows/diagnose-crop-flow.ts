
'use server';
/**
 * @fileOverview A professional Genkit flow for crop health diagnosis.
 * Structured to provide a "Doctor Report" style output.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const DiagnoseCropInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of a crop leaf or plant, as a data URI that must include a MIME type and use Base64 encoding."
    ),
});
export type DiagnoseCropInput = z.infer<typeof DiagnoseCropInputSchema>;

const DiagnoseCropOutputSchema = z.object({
  isPlant: z.boolean().describe('Whether the image contains a plant, crop, or leaf.'),
  verificationMessage: z.string().optional().describe('Message if not a plant.'),
  identification: z.object({
    commonName: z.string().describe('Common name of the crop (e.g., Tomato).'),
    scientificName: z.string().describe('Scientific name of the crop.'),
  }),
  cropType: z.string().describe('Category (e.g., Cereal, Fruit, Vegetable).'),
  disease: z.string().describe('Detected disease name or "Healthy / No Disease Detected".'),
  confidence: z.string().describe('Confidence percentage (e.g., 95%).'),
  severity: z.enum(['Low', 'Medium', 'High', 'None']).describe('Severity level of the infection.'),
  healthScore: z.number().min(0).max(100).describe('Health score 0-100.'),
  possibleCauses: z.array(z.string()).describe('List of possible causes/reasons for the condition.'),
  treatment: z.object({
    organic: z.array(z.string()).describe('Organic treatment suggestions.'),
    chemical: z.array(z.string()).describe('Chemical treatment suggestions.'),
  }),
  preventionTips: z.array(z.string()).describe('Tips to prevent recurrence.'),
});
export type DiagnoseCropOutput = z.infer<typeof DiagnoseCropOutputSchema>;

export async function diagnoseCrop(input: DiagnoseCropInput): Promise<DiagnoseCropOutput> {
  return diagnoseCropFlow(input);
}

const prompt = ai.definePrompt({
  name: 'diagnoseCropPrompt',
  input: { schema: DiagnoseCropInputSchema },
  output: { schema: DiagnoseCropOutputSchema },
  prompt: `You are an expert Agricultural Doctor and Plant Pathologist. Analyze the provided image and generate a structured "Doctor Report".

1. Verification:
   - Ensure the image contains a plant, crop, or leaf.
   - If the image contains humans, animals, or non-plant objects, set isPlant to false and provide a verification message.

2. Diagnosis Requirements:
   - Identify the common and scientific name of the crop.
   - Classify the crop type (Cereal, Fruit, Vegetable, etc.).
   - Detect the specific disease or confirm if it is healthy.
   - Provide a confidence percentage.
   - Assign a severity level (Low, Medium, High, or None if healthy).
   - Calculate a health score (0-100).
   - List possible causes (e.g., specific fungi, nutrient deficiency, moisture levels).
   - Provide treatment suggestions separated into Organic and Chemical methods.
   - Provide clear prevention tips.

Be professional, accurate, and concise.

Photo: {{media url=photoDataUri}}`,
});

const diagnoseCropFlow = ai.defineFlow(
  {
    name: 'diagnoseCropFlow',
    inputSchema: DiagnoseCropInputSchema,
    outputSchema: DiagnoseCropOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
