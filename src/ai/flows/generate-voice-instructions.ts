'use server';
/**
 * @fileOverview This file implements a Genkit flow for generating voice instructions from text.
 *
 * - generateVoiceInstruction - A function that converts text into speech audio.
 * - GenerateVoiceInstructionInput - The input type for the generateVoiceInstruction function.
 * - GenerateVoiceInstructionOutput - The return type for the generateVoiceInstruction function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import * as wav from 'wav';
import { Buffer } from 'buffer';

const GenerateVoiceInstructionInputSchema = z
  .string()
  .describe('The text instruction to convert to speech.');
export type GenerateVoiceInstructionInput = z.infer<typeof GenerateVoiceInstructionInputSchema>;

const GenerateVoiceInstructionOutputSchema = z.object({
  media: z
    .string()
    .describe(
      "The generated speech audio as a data URI (data:audio/wav;base64,<encoded_data>)."
    ),
});
export type GenerateVoiceInstructionOutput = z.infer<
  typeof GenerateVoiceInstructionOutputSchema
>;

export async function generateVoiceInstruction(
  input: GenerateVoiceInstructionInput
): Promise<GenerateVoiceInstructionOutput> {
  return generateVoiceInstructionFlow(input);
}

const generateVoiceInstructionFlow = ai.defineFlow(
  {
    name: 'generateVoiceInstructionFlow',
    inputSchema: GenerateVoiceInstructionInputSchema,
    outputSchema: GenerateVoiceInstructionOutputSchema,
  },
  async (query) => {
    const { media } = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Algenib' },
          },
        },
      },
      prompt: query,
    });

    if (!media) {
      throw new Error('No audio media returned from TTS model.');
    }

    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );

    return {
      media: 'data:audio/wav;base64,' + (await toWav(audioBuffer)),
    };
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    const bufs: any[] = [];
    writer.on('error', reject);
    writer.on('data', function (d: any) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
