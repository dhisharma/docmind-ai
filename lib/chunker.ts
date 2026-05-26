/**
 * Text chunking utility for breaking documents into semantic chunks
 * Uses ~400 token segments with 50 token overlap
 */

const CHUNK_SIZE = 400; // tokens
const OVERLAP = 50; // tokens
const TOKENS_PER_WORD = 1.3; // rough estimate for English text

export function chunkText(text: string): string[] {
  // Clean up text
  const cleanText = text.replace(/\s+/g, ' ').trim();

  // Estimate chunk size in characters (rough approximation)
  const avgWordLength = 4.7;
  const chunkSizeInChars = Math.floor(CHUNK_SIZE * avgWordLength * TOKENS_PER_WORD);
  const overlapInChars = Math.floor(OVERLAP * avgWordLength * TOKENS_PER_WORD);

  const chunks: string[] = [];
  let start = 0;

  while (start < cleanText.length) {
    let end = start + chunkSizeInChars;

    // Try to break at a sentence boundary
    if (end < cleanText.length) {
      const lastPeriod = cleanText.lastIndexOf('.', end);
      const lastQuestion = cleanText.lastIndexOf('?', end);
      const lastExclamation = cleanText.lastIndexOf('!', end);

      const breakPoint = Math.max(lastPeriod, lastQuestion, lastExclamation);

      if (breakPoint > start + chunkSizeInChars * 0.7) {
        end = breakPoint + 1;
      }
    } else {
      end = cleanText.length;
    }

    const chunk = cleanText.substring(start, end).trim();

    if (chunk.length > 0) {
      chunks.push(chunk);
    }

    // Advance start; ensure we always make forward progress
    const nextStart = end - overlapInChars;
    if (nextStart <= start) break; // guard against infinite loop on very short texts
    start = nextStart;

    if (start >= cleanText.length) break;
  }

  return chunks.filter(chunk => chunk.length > 0);
}

export function estimateTokens(text: string): number {
  const words = text.split(/\s+/).length;
  return Math.ceil(words * TOKENS_PER_WORD);
}
