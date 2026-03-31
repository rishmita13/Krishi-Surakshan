
'use server';
/**
 * @fileOverview A Genkit flow that provides AI suggestions for community posts.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const InputSchema = z.object({
  crop: z.string().optional().describe('The crop mentioned in the post.'),
  description: z.string().describe('The description of the crop problem.'),
});
export type CommunityAISuggestInput = z.infer<typeof InputSchema>;

const OutputSchema = z.object({
  suggestion: z.string().describe('A helpful, short suggestion for the farmer.'),
});
export type CommunityAISuggestOutput = z.infer<typeof OutputSchema>;

export async function communityAISuggest(input: CommunityAISuggestInput): Promise<CommunityAISuggestOutput> {
  return communityAISuggestFlow(input);
}

const prompt = ai.definePrompt({
  name: 'communityAISuggestPrompt',
  input: { schema: InputSchema },
  output: { schema: OutputSchema },
  prompt: `You are an expert agricultural advisor helping a farmer in a community forum. 
  
Farmer Post: "{{{description}}}"
Crop: {{{crop}}}

Based on this, suggest a very short, friendly, and practical solution or next step (max 30 words).`,
});

const communityAISuggestFlow = ai.defineFlow(
  {
    name: 'communityAISuggestFlow',
    inputSchema: InputSchema,
    outputSchema: OutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
