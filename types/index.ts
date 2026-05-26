export interface Chunk {
  id: string;
  text: string;
  embedding: number[];
  documentId: string;
  chunkIndex: number;
  startIndex: number;
  endIndex: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  citations?: Citation[];
  timestamp: Date;
}

export interface Citation {
  chunkId: string;
  chunkIndex: number;
  text: string;
  similarity: number;
}

export interface SearchResult {
  chunk: Chunk;
  similarity: number;
  rank: number;
}

export interface UploadResponse {
  documentId: string;
  fileName: string;
  chunkCount: number;
}

export interface QARequest {
  question: string;
  documentId: string;
}

// Auth
export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: string;
}

// Folders & Conversations
export interface Folder {
  id: string;
  name: string;
  userId: string;
  createdAt: string;
}

export interface Conversation {
  id: string;
  title: string;
  userId: string;
  folderId?: string;
  documentId?: string;
  fileName?: string;
  chunkCount?: number;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}
