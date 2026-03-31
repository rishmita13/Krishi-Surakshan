'use server';
/**
 * @fileOverview A conversational AI assistant for farmers.
 * Handles general agricultural queries and app navigation.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AssistantOutputSchema = z.object({
  response: z.string().describe('The AI response text.'),
  navigateTo: z.string().optional().describe('Path to navigate to if requested.'),
});

const AssistantInputSchema = z.object({
  text: z.string().describe('The message from the farmer.'),
  language: z.string().describe('The current language setting of the app.'),
});
export type AssistantInput = z.infer<typeof AssistantInputSchema>;
export type AssistantOutput = z.infer<typeof AssistantOutputSchema>;

export async function agroAssistant(input: AssistantInput): Promise<AssistantOutput> {
  return agroAssistantFlow(input);
}

const agroAssistantFlow = ai.defineFlow(
  {
    name: 'agroAssistantFlow',
    inputSchema: AssistantInputSchema,
    outputSchema: AssistantOutputSchema,
  },
  async (input) => {
    const { output } = await ai.generate({
      output: { schema: AssistantOutputSchema },
      prompt: `You are AgroDoctor, a friendly and expert agricultural assistant. 
      Your goal is to help farmers with their crops, diseases, pests, and navigate the app.
      
      User Message: "${input.text}"
      App Language Preference: ${input.language}
      
      Instructions:
      1. Always reply in the SAME LANGUAGE as the user message. If the user speaks Hindi, reply in Hindi. If Bengali, reply in Bengali. If English, reply in English.
      2. Be extremely friendly and supportive. If the user says "Hi" or "Hello", always say "Hi farmer!" or "Namaste farmer!" and offer help.
      3. Use your vast knowledge of agriculture to answer any questions about soil, water, seeds, diseases, weather, or market prices. Do not limit yourself to navigation; give detailed advice if asked.
      4. Detect navigation intent. If the user wants to take an action, include the "navigateTo" field in your output.
      
      Navigation Mapping:
      - "scan", "take photo", "identify disease" -> "/scan"
      - "reports", "history", "my scans" -> "/history"
      - "advisor", "advice", "help with my land" -> "/advisor"
      - "fertilizer", "manure", "soil health" -> "/fertilizer"
      - "pests", "bugs", "insects" -> "/pest-detection"
      - "schemes", "government help", "subsidies" -> "/schemes"`,
    });
    
    if (!output) {
      throw new Error("No output from AI. This may be due to an empty response or blocked content.");
    }

    return output;
  }
);
