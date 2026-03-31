'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating farmer-friendly treatment recommendations.
 *
 * - generateTreatmentRecommendation - A function that generates treatment recommendations for a given crop disease.
 * - GenerateTreatmentRecommendationInput - The input type for the generateTreatmentRecommendation function.
 * - GenerateTreatmentRecommendationOutput - The return type for the generateTreatmentRecommendation function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTreatmentRecommendationInputSchema = z.object({
  cropName: z.string().describe('The name of the crop (e.g., Tomato, Potato).'),
  detectedDisease: z
    .string()
    .describe('The detected disease name (e.g., Early Blight, Late Blight).'),
});
export type GenerateTreatmentRecommendationInput = z.infer<
  typeof GenerateTreatmentRecommendationInputSchema
>;

const GenerateTreatmentRecommendationOutputSchema = z.object({
  cause: z
    .string()
    .describe(
      'A simple, farmer-friendly explanation of the cause of the disease.'
    ),
  organicSolution: z
    .string()
    .describe(
      'A simple, farmer-friendly organic solution or treatment for the disease, in bullet points.'
    ),
  chemicalTreatment: z
    .string()
    .describe(
      'A simple, farmer-friendly chemical treatment for the disease, in bullet points.'
    ),
  preventionTips: z
    .string()
    .describe(
      'Simple, farmer-friendly prevention tips for the disease, in bullet points.'
    ),
});
export type GenerateTreatmentRecommendationOutput = z.infer<
  typeof GenerateTreatmentRecommendationOutputSchema
>;

export async function generateTreatmentRecommendation(
  input: GenerateTreatmentRecommendationInput
): Promise<GenerateTreatmentRecommendationOutput> {
  return generateTreatmentRecommendationFlow(input);
}

const treatmentRecommendationPrompt = ai.definePrompt({
  name: 'treatmentRecommendationPrompt',
  input: {schema: GenerateTreatmentRecommendationInputSchema},
  output: {schema: GenerateTreatmentRecommendationOutputSchema},
  prompt: `You are an expert agricultural advisor providing simple, farmer-friendly advice.

Based on the following information, generate a comprehensive treatment recommendation for the farmer. The recommendations must be extremely simple and easy to understand, using bullet points where appropriate.

Crop Name: {{{cropName}}}
Detected Disease: {{{detectedDisease}}}

Provide the following sections:
1.  Cause of disease: Explain in simple terms why this disease occurs.
2.  Organic solution: Suggest organic methods or remedies to treat the disease.
3.  Chemical treatment: Suggest chemical options or pesticides to treat the disease.
4.  Prevention tips: Provide advice on how to prevent this disease in the future.

Ensure all output is concise and directly addresses the needs of a farmer with low technical knowledge.`,
});

const generateTreatmentRecommendationFlow = ai.defineFlow(
  {
    name: 'generateTreatmentRecommendationFlow',
    inputSchema: GenerateTreatmentRecommendationInputSchema,
    outputSchema: GenerateTreatmentRecommendationOutputSchema,
  },
  async (input) => {
    const {output} = await treatmentRecommendationPrompt(input);
    return output!;
  }
);
