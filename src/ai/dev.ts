
import { config } from 'dotenv';
config();

import '@/ai/flows/generate-treatment-recommendation.ts';
import '@/ai/flows/generate-voice-instructions.ts';
import '@/ai/flows/generate-smart-crop-advice.ts';
import '@/ai/flows/pest-detection-flow.ts';
import '@/ai/flows/generate-fertilizer-plan.ts';
import '@/ai/flows/explain-scheme.ts';
import '@/ai/flows/diagnose-crop-flow.ts';
import '@/ai/flows/assistant-flow.ts';
