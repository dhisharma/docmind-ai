/**
 * API route for document upload
 * POST /api/upload
 *
 * Accepts multipart form data with a PDF or TXT file
 * Returns: { documentId, fileName, chunkCount }
 */

import { NextRequest, NextResponse } from 'next/server';
import { chunkText } from '@/lib/chunker';
import { generateEmbedding } from '@/lib/embeddings';
import { addChunkToStore } from '@/lib/retriever';
import { Chunk, UploadResponse } from '@/types';

// Primary PDF parser — uses pdf-parse which bundles pdfjs v2
// Safe on Node.js v22; the v20 Turbopack crash was a Node/V8 bug
async function extractTextWithPdfParse(buffer: Buffer): Promise<string> {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const pdfParse = require('pdf-parse/lib/pdf-parse');
  const result = await pdfParse(buffer);
  return result.text || '';
}

// Fallback: simple regex extractor for basic text-based PDFs
function extractTextFromPDFRegex(buffer: Buffer): string {
  const raw = buffer.toString('latin1');
  const texts: string[] = [];
  const decodePdfString = (s: string) =>
    s
      .replace(/\\([0-7]{3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)))
      .replace(/\\n/g, '\n').replace(/\\r/g, '\r').replace(/\\t/g, '\t')
      .replace(/\\(.)/g, '$1');
  const btEt = /BT([\s\S]*?)ET/g;
  let block: RegExpExecArray | null;
  while ((block = btEt.exec(raw)) !== null) {
    const strOps = /\(([^)\\]*(?:\\.[^)\\]*)*)\)\s*T[jJ]/g;
    let m: RegExpExecArray | null;
    while ((m = strOps.exec(block[1])) !== null) {
      const decoded = decodePdfString(m[1]).replace(/[^\x20-\x7E\n\r\t]/g, '');
      if (decoded.trim()) texts.push(decoded);
    }
  }
  return texts.join(' ').replace(/\s+/g, ' ').trim();
}

async function parsePDF(buffer: Buffer): Promise<string> {
  try {
    const text = await extractTextWithPdfParse(buffer);
    if (text.trim().length > 20) return text;
  } catch {
    // fall through to regex fallback
  }
  return extractTextFromPDFRegex(buffer);
}

export const maxDuration = 60;

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const supportedTypes = ['application/pdf', 'text/plain'];
    if (!supportedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Only PDF and TXT files are supported' },
        { status: 400 }
      );
    }

    const fileBuffer = await file.arrayBuffer();
    const fileName = file.name;
    let text = '';

    if (file.type === 'application/pdf') {
      text = await parsePDF(Buffer.from(fileBuffer));
    } else {
      text = new TextDecoder().decode(fileBuffer);
    }

    if (!text.trim()) {
      return NextResponse.json(
        { error: 'File is empty or could not be parsed' },
        { status: 400 }
      );
    }

    const documentId = `doc_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    const textChunks = chunkText(text);

    if (textChunks.length === 0) {
      return NextResponse.json(
        { error: 'Could not extract any text from the file' },
        { status: 400 }
      );
    }

    const chunks: Chunk[] = [];
    let chunkIndex = 0;
    let startIndex = 0;

    for (const chunkTextContent of textChunks) {
      const embedding = await generateEmbedding(chunkTextContent);

      const chunk: Chunk = {
        id: `chunk_${documentId}_${chunkIndex}`,
        text: chunkTextContent,
        embedding,
        documentId,
        chunkIndex,
        startIndex,
        endIndex: startIndex + chunkTextContent.length,
      };

      chunks.push(chunk);
      addChunkToStore(chunk);

      startIndex += chunkTextContent.length;
      chunkIndex++;
    }

    const response: UploadResponse = {
      documentId,
      fileName,
      chunkCount: chunks.length,
    };

    return NextResponse.json(response, { status: 200 });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to process file' },
      { status: 500 }
    );
  }
}
