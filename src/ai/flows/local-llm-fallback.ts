'use server';
/**
 * @fileOverview Implements the Local LLM Fallback flow.
 *
 * This flow allows the AI to fallback to a local LLM if the answer to a question is not found in the uploaded notes.
 * This file is now primarily for development and debugging, as the logic has been consolidated into contextual-ai-answers.ts
 *
 * @param {string} query - The question asked by the user.
 * @returns {Promise<string>} - The answer to the question, either from the notes or from the local LLM.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const LocalLLMFallbackInputSchema = z.string();
export type LocalLLMFallbackInput = z.infer<typeof LocalLLMFallbackInputSchema>;

const LocalLLMFallbackOutputSchema = z.string();
export type LocalLLMFallbackOutput = z.infer<typeof LocalLLMFallbackOutputSchema>;

export async function localLLMFallback(query: string): Promise<string> {
  return localLLMFallbackFlow(query);
}

const localLLMFallbackFlow = ai.defineFlow(
  {
    name: 'localLLMFallbackFlow',
    inputSchema: LocalLLMFallbackInputSchema,
    outputSchema: LocalLLMFallbackOutputSchema,
  },
  async query => {
    const {text} = await ai.generate({
      prompt: `Answer the question based on your general knowledge.\nQuestion: ${query}`,
    });
    return text;
  }
);
