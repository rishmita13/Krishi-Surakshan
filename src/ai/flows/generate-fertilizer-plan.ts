'use server';
/**
 * @fileOverview A professional Genkit flow for generating comprehensive fertilizer guides.
 * Optimized for Indian farmers with dual-language support (English & Pure Hindi).
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FertilizerPlanInputSchema = z.object({
  crop: z.string().describe('The name of the crop.'),
  soilType: z.string().optional().default('Loamy'),
  season: z.string().optional().default('Current'),
});
export type FertilizerPlanInput = z.infer<typeof FertilizerPlanInputSchema>;

const NutrientSchema = z.object({
  name: z.string(),
  percentage: z.number(),
  role: z.string(),
});

const LanguageReportSchema = z.object({
  recommendedFertilizer: z.string(),
  type: z.string(),
  easyExplanation: z.string(),
  nutrients: z.array(NutrientSchema),
  howToApply: z.array(z.string()),
  organicAlternatives: z.array(z.string()),
  benefits: z.array(z.string()),
  warnings: z.array(z.string()),
});

const FertilizerPlanOutputSchema = z.object({
  cropName: z.string(),
  npkRatio: z.string(),
  english: LanguageReportSchema,
  hindi: LanguageReportSchema,
});
export type FertilizerPlanOutput = z.infer<typeof FertilizerPlanOutputSchema>;

export async function generateFertilizerPlan(input: FertilizerPlanInput): Promise<FertilizerPlanOutput> {
  return fertilizerPlanFlow(input);
}

const prompt = ai.definePrompt({
  name: 'fertilizerPlanPrompt',
  input: { schema: FertilizerPlanInputSchema },
  output: { schema: FertilizerPlanOutputSchema },
  prompt: `You are an expert Indian Agricultural Assistant. Generate a COMPLETE and EASY-TO-UNDERSTAND fertilizer guide for the crop: {{{crop}}}.

INSTRUCTIONS:
1. Explain NPK clearly: N=Nitrogen (leaves), P=Phosphorus (roots/flowers), K=Potassium (strength).
2. Language Rule: Provide the full report in English AND then in pure, simple Hindi (no Hinglish).
3. Visuals: Ensure percentages for N, P, and K are realistic for this crop.
4. Structure:
   - Recommended Fertilizer (Name, NPK ratio, Type).
   - Nutrient Breakdown (%, Role).
   - How to Apply (Step-by-step, exact quantity, frequency).
   - Organic Alternatives.
   - Benefits (what improvement will the farmer see?).
   - Warnings (overuse effects, safety tips).
   - Easy Explanation (A simple 1-sentence box like "This helps your plant grow faster and stronger").

Target: Indian Farmers with low technical knowledge. Use simple words.`,
});

const fertilizerPlanFlow = ai.defineFlow(
  {
    name: 'fertilizerPlanFlow',
    inputSchema: FertilizerPlanInputSchema,
    outputSchema: FertilizerPlanOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
