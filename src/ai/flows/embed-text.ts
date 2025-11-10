
'use server';
/**
 * @fileOverview A Genkit flow for generating text embeddings.
 */

import { ai } from '@/ai/genkit';
import { localEmbed } from '@/ai/local-embed';

/**
 * Plain helper to get embedding for a text. This avoids registering a Genkit flow
 * which had runtime issues when ai/embed was not available in some environments.
 */
export async function embedText(text: string): Promise<number[]> {
  try {
    if (typeof (ai as any)?.embed === 'function') {
      const embeddingResponse = await (ai as any).embed({
        model: 'googleai/text-embedding-004',
        content: text,
      });
      if (Array.isArray(embeddingResponse)) return embeddingResponse as number[];
      if (embeddingResponse?.data) return embeddingResponse.data as number[];
      return embeddingResponse as number[];
    }
  } catch (e) {
    console.warn('ai.embed failed, falling back to localEmbed:', e);
  }

  return localEmbed(text, 512);
}
