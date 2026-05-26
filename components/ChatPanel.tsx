'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, FileText, Upload } from 'lucide-react';
import { ChatMessage as ChatMessageType, Citation } from '@/types';

interface ChatPanelProps {
  documentId: string | null;
  fileName?: string;
  messages: ChatMessageType[];
  onSendMessage: (message: string) => Promise<void>;
  onCitationClick: (citation: Citation) => void;
  onUploadClick: () => void;
  isLoading: boolean;
}

export function ChatPanel({
  documentId,
  fileName,
  messages,
  onSendMessage,
  onCitationClick,
  onUploadClick,
  isLoading,
}: ChatPanelProps) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Auto-resize textarea
  useEffect(() => {
    const ta = textareaRef.current;
    if (!ta) return;
    ta.style.height = 'auto';
    ta.style.height = Math.min(ta.scrollHeight, 160) + 'px';
  }, [input]);

  async function submit() {
    if (!input.trim() || !documentId || isLoading) return;
    const msg = input.trim();
    setInput('');
    await onSendMessage(msg);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); }
  }

  function renderContent(text: string, citations: Citation[] = []) {
    return text.split(/(\[Chunk \d+\])/g).map((part, i) => {
      const match = part.match(/\[Chunk (\d+)\]/);
      if (match) {
        const idx = parseInt(match[1]) - 1;
        const citation = citations.find((c) => c.chunkIndex === idx);
        return (
          <button
            key={i}
            onClick={() => citation && onCitationClick(citation)}
            className="inline-flex items-center gap-1 px-1.5 py-0.5 mx-0.5 rounded bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 hover:bg-blue-200 dark:hover:bg-blue-900 text-xs font-medium transition-colors"
          >
            {part}
          </button>
        );
      }
      return <span key={i}>{part}</span>;
    });
  }

  return (
    <div className="flex flex-col h-full bg-white dark:bg-slate-950">
      {/* Header bar */}
      {fileName && (
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 shrink-0">
          <FileText className="w-4 h-4 text-blue-500" />
          <span className="text-sm text-slate-700 dark:text-slate-300 truncate">{fileName}</span>
          <button
            onClick={onUploadClick}
            className="ml-auto text-xs text-slate-500 dark:text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1"
          >
            <Upload className="w-3 h-3" /> Replace
          </button>
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-6 space-y-5">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center gap-4">
            {documentId ? (
              <>
                <div className="w-16 h-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                  <FileText className="w-8 h-8 text-blue-500" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Ready to answer</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Ask anything about your document</p>
                </div>
              </>
            ) : (
              <>
                <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <Upload className="w-8 h-8 text-slate-400" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">Upload a document</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Upload a PDF or TXT to start asking questions</p>
                </div>
                <button
                  onClick={onUploadClick}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                >
                  Upload Document
                </button>
              </>
            )}
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <div key={msg.id} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                {msg.role === 'assistant' && (
                  <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold mr-2 mt-0.5 shrink-0">
                    AI
                  </div>
                )}
                <div
                  className={`max-w-[75%] px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-blue-600 text-white rounded-br-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-900 dark:text-slate-100 rounded-bl-sm'
                  }`}
                >
                  {msg.role === 'assistant'
                    ? renderContent(msg.content, msg.citations)
                    : msg.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-white text-xs font-bold mr-2 mt-0.5 shrink-0">AI</div>
                <div className="bg-slate-100 dark:bg-slate-800 px-4 py-3 rounded-2xl rounded-bl-sm">
                  <div className="flex gap-1 items-center">
                    {[0, 150, 300].map((d) => (
                      <div key={d} className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </>
        )}
      </div>

      {/* Input */}
      <div className="border-t border-slate-200 dark:border-slate-800 p-4 bg-white dark:bg-slate-950">
        {!documentId ? (
          <button
            onClick={onUploadClick}
            className="w-full py-3 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-sm text-slate-500 dark:text-slate-400 hover:border-blue-400 hover:text-blue-500 transition-colors"
          >
            Click to upload a document and start chatting
          </button>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); submit(); }} className="flex gap-3 items-end">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question about your document…"
              disabled={isLoading}
              rows={1}
              className="flex-1 resize-none px-4 py-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-60 text-sm"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              className="w-11 h-11 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 text-white flex items-center justify-center transition-colors shrink-0"
            >
              {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
