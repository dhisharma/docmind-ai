/**
 * API route for document question answering
 * POST /api/qa
 *
 * Accepts: { question, documentId }
 * Returns: streaming text response with citations in format [Chunk N]
 */

import { NextRequest, NextResponse } from 'next/server';
import { generateEmbedding } from '@/lib/embeddings';
import { searchChunks } from '@/lib/retriever';
import { QARequest } from '@/types';

export const maxDuration = 60;

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const MODEL = 'gpt-4o-mini';

export async function POST(request: NextRequest) {
  try {
    if (!OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    const body: QARequest = await request.json();
    const { question, documentId } = body;

    if (!question || !documentId) {
      return NextResponse.json(
        { error: 'Missing question or documentId' },
        { status: 400 }
      );
    }

    // Generate embedding for the question
    const questionEmbedding = await generateEmbedding(question);

    // Search for relevant chunks
    const searchResults = searchChunks(questionEmbedding, documentId, 3);

    if (searchResults.length === 0) {
      return NextResponse.json(
        { error: 'No relevant content found in the document' },
        { status: 404 }
      );
    }

    // Build context from retrieved chunks
    let context = 'Relevant document excerpts:\n\n';
    const citationMap: Record<number, string> = {};

    searchResults.forEach((result) => {
      const chunkNumber = result.chunk.chunkIndex + 1;
      context += `[Chunk ${chunkNumber}]: ${result.chunk.text}\n\n`;
      citationMap[chunkNumber] = result.chunk.text;
    });

    // Create system prompt that forces citations
    const systemPrompt = `You are a helpful document assistant. Answer the user's question based on the provided document excerpts.

IMPORTANT: You MUST cite your sources using this exact format: [Chunk N] where N is the chunk number.
- When you use information from a chunk, immediately follow it with [Chunk N]
- Reference multiple chunks if the answer spans multiple sections
- Example: "According to the document [Chunk 1], the company was founded in 2020 [Chunk 2]."

If the answer cannot be found in the provided excerpts, say "I cannot find this information in the provided document."`;

    // Call OpenAI API with streaming
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${OPENAI_API_KEY}`,
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          {
            role: 'system',
            content: systemPrompt,
          },
          {
            role: 'user',
            content: `${context}\n\nQuestion: ${question}`,
          },
        ],
        temperature: 0.7,
        max_tokens: 1000,
        stream: true,
      }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`);
    }

    // Stream the response
    const reader = response.body?.getReader();
    if (!reader) {
      throw new Error('No response body');
    }

    const encoder = new TextEncoder();
    const decoder = new TextDecoder();

    const stream = new ReadableStream({
      async start(controller) {
        try {
          while (true) {
            const { done, value } = await reader.read();

            if (done) {
              controller.close();
              break;
            }

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');

            for (const line of lines) {
              if (line.startsWith('data: ')) {
                const data = line.slice(6);

                if (data === '[DONE]') {
                  continue;
                }

                if (data.trim()) {
                  try {
                    const parsed = JSON.parse(data);
                    const content = parsed.choices?.[0]?.delta?.content;

                    if (content) {
                      controller.enqueue(encoder.encode(content));
                    }
                  } catch {
                    // Skip parsing errors
                  }
                }
              }
            }
          }
        } catch (error) {
          console.error('Stream error:', error);
          controller.error(error);
        }
      },
    });

    return new NextResponse(stream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      },
    });
  } catch (error) {
    console.error('QA error:', error);

    let errorMessage = 'Failed to generate answer';
    if (error instanceof Error) {
      errorMessage = error.message;
    }

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
