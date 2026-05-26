# DocMind AI - Smart Document Q&A

An intelligent document question-answering web application that uses AI to understand and answer questions about uploaded documents. Built with Next.js 14, TypeScript, and OpenAI's latest models.

## Features

✨ **Document Upload** - Support for PDF and TXT files with intelligent chunking
🔍 **Semantic Search** - Vector embeddings with cosine similarity for accurate retrieval
💬 **Real-time Streaming** - Token-by-token streaming responses for instant feedback
🔗 **Citation Tracking** - Automatic source attribution and clickable citation badges
📊 **Performance Stats** - Monitor chunks indexed, query count, and response times
🎨 **Professional UI** - Clean, responsive design with Tailwind CSS and shadcn/ui
📱 **Mobile Optimized** - Works seamlessly on desktop, tablet, and mobile devices

## Tech Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui + Radix UI
- **AI/ML**: OpenAI API (gpt-4o-mini + text-embedding-3-small)
- **PDF Parsing**: pdf-parse
- **Icons**: Lucide React

## Project Structure

```
docmind-ai/
├── app/
│   ├── api/
│   │   ├── upload/route.ts       # Document upload endpoint
│   │   └── qa/route.ts           # Question answering with streaming
│   ├── layout.tsx                # Root layout
│   ├── page.tsx                  # Main app
│   └── globals.css               # Global styles
├── components/
│   ├── DocumentSidebar.tsx       # Upload zone & info
│   ├── ChatPanel.tsx             # Chat interface
│   ├── UploadZone.tsx            # File upload
│   └── SourcesPanel.tsx          # Citation viewer
├── lib/
│   ├── chunker.ts                # Text chunking
│   ├── embeddings.ts             # OpenAI embeddings
│   └── retriever.ts              # Vector search
├── types/index.ts                # TypeScript types
└── .env.local.example            # Env template
```

## Quick Start

### 1. Prerequisites
- Node.js 20.9.0+
- OpenAI API key from https://platform.openai.com/api-keys

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Environment Variables

```bash
cp .env.local.example .env.local
```

Edit `.env.local` and add your OpenAI API key:
```
OPENAI_API_KEY=sk-your-key-here
```

### 4. Run Development Server

```bash
npm run dev
```

Visit http://localhost:3000

## How It Works

### Document Processing
1. Upload PDF or TXT file
2. Content is extracted and chunked (~400 tokens each)
3. Each chunk gets an embedding via text-embedding-3-small
4. Embeddings stored in-memory vector store

### Question Answering
1. Question is embedded
2. Top 3 relevant chunks found via cosine similarity
3. GPT-4o-mini generates answer with [Chunk N] citations
4. Response streamed token-by-token to frontend

### Citation System
- Automatic [Chunk N] references in responses
- Click badges to view full source text
- Relevance scores show confidence level

## API Endpoints

### POST /api/upload
Upload a document for processing.

**Request:**
```
Content-Type: multipart/form-data
{ file: File }
```

**Response:**
```json
{
  "documentId": "doc_timestamp_random",
  "fileName": "document.pdf",
  "chunkCount": 42
}
```

### POST /api/qa
Ask a question about the document.

**Request:**
```json
{
  "question": "What is discussed?",
  "documentId": "doc_timestamp_random"
}
```

**Response:**
```
Streaming text with [Chunk N] citations
```

## Configuration

### Change AI Model
Edit `app/api/qa/route.ts`:
```typescript
const MODEL = 'gpt-4-turbo'; // Change from gpt-4o-mini
```

### Adjust Chunk Size
Edit `lib/chunker.ts`:
```typescript
const CHUNK_SIZE = 500;  // Default 400
const OVERLAP = 100;      // Default 50
```

### Top-K Results
Edit `app/api/qa/route.ts`:
```typescript
const searchResults = searchChunks(embedding, docId, 5); // Default 3
```

## Deployment

### Vercel (Recommended)

1. Push to GitHub
2. Go to https://vercel.com/new
3. Import your repo
4. Add `OPENAI_API_KEY` environment variable
5. Deploy

### Docker

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build
EXPOSE 3000
CMD ["npm", "start"]
```

```bash
docker build -t docmind .
docker run -e OPENAI_API_KEY=sk-... -p 3000:3000 docmind
```

## Troubleshooting

**"OpenAI API key not configured"**
- Check `.env.local` exists with correct key
- Restart dev server
- Verify key at https://platform.openai.com/api-keys

**"File could not be parsed"**
- Ensure PDF isn't corrupted
- Try a simple TXT file
- Max file size: 10MB

**"No relevant content found"**
- Rephrase your question
- Check document uploaded successfully
- Use different keywords

**Slow responses**
- First query slower (embedding generation)
- Large documents take longer
- Free tier has rate limits

## Performance

- Document Processing: 2-5 seconds (10 pages)
- Question Response: 1-3 seconds
- Chunk Retrieval: <100ms
- Cost: ~$0.01-0.05 per question

## Limitations

- In-memory storage (resets on restart)
- No built-in authentication
- Single document at a time
- Best for documents <50 pages

## Future Enhancements

- Database persistence
- User authentication
- Multi-document search
- Custom system prompts
- PDF export
- Real-time collaboration

## License

MIT

## Support

- GitHub Issues
- OpenAI Docs: https://platform.openai.com/docs
- Next.js Docs: https://nextjs.org/docs

## Credits

Built with:
- Next.js
- OpenAI
- Tailwind CSS
- Vercel

---

**Perfect for your Upwork portfolio** - Full-stack AI application showcasing modern web technologies!
