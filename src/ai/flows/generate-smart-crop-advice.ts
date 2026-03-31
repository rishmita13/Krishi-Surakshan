
'use server';
/**
 * @fileOverview AI Advisor using real-world crop recommendation datasets (NPK, pH, Rainfall).
 * Enhanced to support land-size based calculations for irrigation, fertilizer, pesticides, and budget.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SmartCropAdviceInputSchema = z.object({
  crop: z.string().describe('The type of crop.'),
  location: z.string().describe('The geographical location.'),
  season: z.string().describe('The current season.'),
  question: z.string().describe('The specific question.'),
  landSize: z.number().optional().describe('Land size in square feet.'),
  parameters: z.object({
    N: z.number().optional().describe('Nitrogen content'),
    P: z.number().optional().describe('Phosphorus content'),
    K: z.number().optional().describe('Potassium content'),
    ph: z.number().optional().describe('Soil pH level'),
    humidity: z.number().optional().describe('Local humidity'),
    temperature: z.number().optional().describe('Local temperature'),
  }).optional(),
});
export type SmartCropAdviceInput = z.infer<typeof SmartCropAdviceInputSchema>;

const SmartCropAdviceOutputSchema = z.object({
  explanation: z.string().describe('A short, simple explanation.'),
  steps: z.array(z.string()).describe('Step-by-step instructions.'),
  recommendation: z.string().describe('Data-driven recommendation based on NPK/pH if available.'),
  warning: z.string().optional().describe('Optional warnings (e.g., fungal risk due to high humidity).'),
  irrigation: z.object({
    liters: z.string().describe('Estimated water required in liters based on land size.'),
    frequency: z.string().describe('How often to irrigate.'),
    timing: z.string().describe('Best time of day for irrigation.'),
  }).optional(),
  fertilizerDetail: z.object({
    quantity: z.string().describe('Estimated fertilizer quantity required.'),
    timing: z.string().describe('When to apply the fertilizer.'),
    types: z.array(z.string()).describe('Recommended fertilizer types (NPK balance).'),
  }).optional(),
  pesticideDetail: z.object({
    quantity: z.string().describe('Estimated pesticide quantity required.'),
    timing: z.string().describe('When to apply the pesticides.'),
    safety: z.string().describe('Safety instructions for application.'),
  }).optional(),
  budgetEstimation: z.object({
    total: z.string().describe('Total estimated cost.'),
    breakdown: z.array(z.object({
      item: z.string(),
      cost: z.string(),
    })).describe('Itemized cost breakdown.'),
  }).optional(),
});
export type SmartCropAdviceOutput = z.infer<typeof SmartCropAdviceOutputSchema>;

export async function generateSmartCropAdvice(input: SmartCropAdviceInput): Promise<SmartCropAdviceOutput> {
  return smartCropAdviceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartAdvicePrompt',
  input: { schema: SmartCropAdviceInputSchema },
  output: { schema: SmartCropAdviceOutputSchema },
  prompt: `You are an expert agricultural advisor trained on real-world crop recommendation datasets.

Context:
Crop: {{{crop}}}
Location: {{{location}}}
Season: {{{season}}}
Land Size: {{landSize}} sq ft
Parameters (NPK, pH, Weather): {{{parameters}}}

Question: {{{question}}}

Using real-world agricultural principles:
1. Provide a clear explanation answering the question.
2. If landSize is provided, calculate:
   - Irrigation: Estimate total water (liters) and frequency for the specific crop and land size.
   - Fertilizer: Calculate required amounts of NPK based on land size and crop type.
   - Pesticide: Estimate pesticide amounts for preventative or curative care for the land size.
   - Budget: Provide a realistic total budget estimation in INR for seeds, water, fertilizer, and labor for this specific land size.
3. If humidity > 80% and temperature is 25-35°C, warn about high fungal disease risk.
4. Keep the language simple and actionable.`,
});

const smartCropAdviceFlow = ai.defineFlow(
  {
    name: 'smartCropAdviceFlow',
    inputSchema: SmartCropAdviceInputSchema,
    outputSchema: SmartCropAdviceOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
