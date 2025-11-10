
'use server';

/**
 * @fileOverview This file contains the Genkit flow for answering questions based on the content of uploaded notes.
 * It uses a RAG (Retrieval-Augmented Generation) approach.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { localLLMFallback } from './local-llm-fallback';

// Define a type for a note with its embedding
const NoteWithEmbeddingSchema = z.object({
  id: z.string(),
  title: z.string(),
  content: z.string(),
  embedding: z.array(z.number()),
});
type NoteWithEmbedding = z.infer<typeof NoteWithEmbeddingSchema>;

const ContextualAIAnswersInputSchema = z.object({
  question: z.string().describe('The question asked by the user.'),
  notes: z.array(NoteWithEmbeddingSchema).describe('A list of the user\'s notes, each with its vector embedding.'),
});
export type ContextualAIAnswersInput = z.infer<typeof ContextualAIAnswersInputSchema>;

const ContextualAIAnswersOutputSchema = z.object({
  answer: z.string().describe('The answer to the question, based *only* on the provided context. If the context does not contain the answer, you must state that the answer was not found in the notes.'),
  source: z.enum(['notes', 'llm']).describe('Set to "notes" if you found the answer in the context. Set to "llm" if the answer was not in the context.'),
});
export type ContextualAIAnswersOutput = z.infer<typeof ContextualAIAnswersOutputSchema>;

// Helper function to calculate dot product
function dotProduct(vecA: number[], vecB: number[]): number {
  let product = 0;
  for (let i = 0; i < vecA.length; i++) {
    product += vecA[i] * vecB[i];
  }
  return product;
}

export async function contextualAIAnswers(input: ContextualAIAnswersInput): Promise<ContextualAIAnswersOutput> {
  // If there are no notes, go straight to the fallback LLM.
  if (!input.notes || input.notes.length === 0) {
    const fallbackAnswer = await localLLMFallback(input.question);
    return { answer: fallbackAnswer, source: 'llm' };
  }

  // 1. Generate an embedding for the user's question.
  let questionEmbedding: number[];
  try {
    if (typeof (ai as any)?.embed === 'function') {
      const questionEmbeddingResponse = await (ai as any).embed({
        model: 'googleai/text-embedding-004',
        content: input.question,
      });
      questionEmbedding = Array.isArray(questionEmbeddingResponse)
        ? questionEmbeddingResponse
        : questionEmbeddingResponse?.data || questionEmbeddingResponse;
    } else {
      throw new Error('ai.embed not available');
    }
  } catch (e) {
    // lazy-import local fallback to avoid circular imports
    const { localEmbed } = await import('@/ai/local-embed');
    console.warn('Embedding via ai failed, using local fallback:', e);
    questionEmbedding = localEmbed(input.question, 512);
  }

  // 2. Find the most relevant note using dot product similarity.
  let mostRelevantNote: NoteWithEmbedding | null = null;
  let highestSimilarity = -Infinity;

  for (const note of input.notes) {
    if (note.embedding && note.embedding.length > 0) {
      const similarity = dotProduct(questionEmbedding, note.embedding);
      if (similarity > highestSimilarity) {
        highestSimilarity = similarity;
        mostRelevantNote = note;
      }
    }
  }

  // Define a similarity threshold
  const SIMILARITY_THRESHOLD = 0.5;

  // 3. If a relevant note is found above the threshold, use it as context.
  if (mostRelevantNote && highestSimilarity > SIMILARITY_THRESHOLD) {
    const flowResult = await contextualAIAnswersFlow({
      question: input.question,
      context: `Title: ${mostRelevantNote.title}\nContent: ${mostRelevantNote.content}`,
    });
    // contextualAIAnswersFlow may return either { output } or the output object directly
    const output = (flowResult as any)?.output ?? flowResult;

    // If the answer is still not in the most relevant note, fallback to LLM
    if (output?.source === 'llm') {
      const fallbackAnswer = await localLLMFallback(input.question);
      return { answer: fallbackAnswer, source: 'llm' };
    }

    return output!;
  } else {
    // 4. Otherwise, fallback to the general LLM.
    const fallbackAnswer = await localLLMFallback(input.question);
    return { answer: fallbackAnswer, source: 'llm' };
  }
}

// This is the underlying prompt that expects a single string of context.
const PromptInputSchema = z.object({
  question: z.string(),
  context: z.string(),
});

const contextualAIAnswersFlow = ai.defineFlow(
  {
    name: 'contextualAIAnswersFlow',
    inputSchema: PromptInputSchema,
    outputSchema: ContextualAIAnswersOutputSchema,
  },
  async ({ question, context }) => {
    try {
      const { output } = await ai.generate({
        prompt: `You are a helpful study assistant. Your task is to answer the user's question based *only* on the provided context from their notes.
        
        Context from user's notes:
        ---
        ${context}
        ---
        
        Question: ${question}
        
        Carefully analyze the context. 
        - If you can find the answer within the context, provide it and set the "source" to "notes".
        - If the answer is not in the context, you MUST state that the answer is not in the notes and set the "source" to "llm". Do not use any other knowledge.`,
        output: { schema: ContextualAIAnswersOutputSchema },
      });
      
      if (!output) {
        throw new Error('No output received from AI');
      }
      
      return output;
    } catch (error) {
      console.error('Error in contextualAIAnswersFlow:', error);
      throw new Error(
        error instanceof Error 
          ? `AI Error: ${error.message}` 
          : 'Failed to generate AI response'
      );
    }
  }
);
