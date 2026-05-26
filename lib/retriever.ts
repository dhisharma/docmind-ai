/**
 * Retriever utility for finding relevant document chunks
 * Uses in-memory vector store with cosine similarity search
 */

import { Chunk, SearchResult } from '@/types';
import { cosineSimilarity } from './embeddings';

declare global {
  // eslint-disable-next-line no-var
  var __docmind_vector_store__: VectorStore | undefined;
}

// In-memory vector store
class VectorStore {
  private chunks: Map<string, Chunk> = new Map();
  private documentChunks: Map<string, string[]> = new Map();

  addChunk(chunk: Chunk): void {
    this.chunks.set(chunk.id, chunk);

    if (!this.documentChunks.has(chunk.documentId)) {
      this.documentChunks.set(chunk.documentId, []);
    }

    this.documentChunks.get(chunk.documentId)!.push(chunk.id);
  }

  getChunk(id: string): Chunk | undefined {
    return this.chunks.get(id);
  }

  getDocumentChunks(documentId: string): Chunk[] {
    const chunkIds = this.documentChunks.get(documentId) || [];
    return chunkIds.map(id => this.chunks.get(id)!).filter(Boolean);
  }

  searchByEmbedding(
    embedding: number[],
    documentId: string,
    topK: number = 3
  ): SearchResult[] {
    const chunks = this.getDocumentChunks(documentId);

    const results = chunks.map((chunk, index) => ({
      chunk,
      similarity: cosineSimilarity(embedding, chunk.embedding),
      rank: index,
    }));

    // Sort by similarity in descending order
    results.sort((a, b) => b.similarity - a.similarity);

    // Return top K results
    return results.slice(0, topK);
  }

  getAllChunks(): Chunk[] {
    return Array.from(this.chunks.values());
  }

  clear(): void {
    this.chunks.clear();
    this.documentChunks.clear();
  }

  size(): number {
    return this.chunks.size;
  }
}

// Global vector store — stored on globalThis so it survives Turbopack's
// per-route module re-evaluation and hot reloads in dev
if (!globalThis.__docmind_vector_store__) {
  globalThis.__docmind_vector_store__ = new VectorStore();
}
export const vectorStore = globalThis.__docmind_vector_store__;

export function addChunkToStore(chunk: Chunk): void {
  vectorStore.addChunk(chunk);
}

export function searchChunks(
  queryEmbedding: number[],
  documentId: string,
  topK: number = 3
): SearchResult[] {
  return vectorStore.searchByEmbedding(queryEmbedding, documentId, topK);
}

export function getDocumentChunkCount(documentId: string): number {
  return vectorStore.getDocumentChunks(documentId).length;
}

export function getTotalChunkCount(): number {
  return vectorStore.size();
}

export function getAllStoredChunks(): Chunk[] {
  return vectorStore.getAllChunks();
}

export function clearVectorStore(): void {
  vectorStore.clear();
}
