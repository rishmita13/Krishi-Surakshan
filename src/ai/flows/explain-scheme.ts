
'use server';
/**
 * @fileOverview A Genkit flow that explains government schemes to farmers.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const InputSchema = z.object({
  schemeName: z.string().describe('The name of the government scheme.'),
  language: z.enum(['en', 'hi', 'bn']).default('en'),
});
export type ExplainSchemeInput = z.infer<typeof InputSchema>;

const OutputSchema = z.object({
  explanation: z.string().describe('A simple, friendly explanation of the scheme.'),
  benefits: z.array(z.string()).describe('Key benefits of the scheme.'),
});
export type ExplainSchemeOutput = z.infer<typeof OutputSchema>;

export async function explainScheme(input: ExplainSchemeInput): Promise<ExplainSchemeOutput> {
  return explainSchemeFlow(input);
}

const prompt = ai.definePrompt({
  name: 'explainSchemePrompt',
  input: { schema: InputSchema },
  output: { schema: OutputSchema },
  prompt: `You are an expert government policy advisor helping a farmer. 
  
Scheme: "{{{schemeName}}}"
Language: {{{language}}}

Provide a very simple, farmer-friendly explanation of what this scheme is and its key benefits. 
Use the requested language. Keep it encouraging and clear.`,
});

const explainSchemeFlow = ai.defineFlow(
  {
    name: 'explainSchemeFlow',
    inputSchema: InputSchema,
    outputSchema: OutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
