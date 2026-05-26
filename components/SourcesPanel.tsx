'use client';

import { X } from 'lucide-react';
import { Citation } from '@/types';

interface SourcesPanelProps {
  citation: Citation | null;
  onClose: () => void;
}

export function SourcesPanel({ citation, onClose }: SourcesPanelProps) {
  if (!citation) {
    return (
      <div className="w-72 shrink-0 border-l border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 flex items-center justify-center p-6">
        <p className="text-sm text-slate-400 dark:text-slate-500 text-center">
          Click a citation badge to view its source
        </p>
      </div>
    );
  }

  const score = Math.round(citation.similarity * 100);

  return (
    <div className="w-72 shrink-0 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200 dark:border-slate-800">
        <h2 className="font-semibold text-slate-900 dark:text-white text-sm">Source</h2>
        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <span className="inline-block px-3 py-1 bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 rounded-full text-xs font-medium">
          Chunk {citation.chunkIndex + 1}
        </span>

        <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3">
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">Relevance</p>
          <div className="flex items-center gap-2">
            <div className="flex-1 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <div className="h-full bg-blue-500 rounded-full" style={{ width: `${score}%` }} />
            </div>
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">{score}%</span>
          </div>
        </div>

        <div>
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400 uppercase tracking-wide mb-2">Text</p>
          <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-3 border border-slate-200 dark:border-slate-700">
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap wrap-break-word">
              {citation.text}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
