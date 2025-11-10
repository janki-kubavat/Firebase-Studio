'use server';
import { config } from 'dotenv';
config();

import '@/ai/flows/local-llm-fallback.ts';
import '@/ai/flows/contextual-ai-answers.ts';
import '@/ai/flows/embed-text';
