'use client';

import { FileText, X } from 'lucide-react';
import { UploadZone } from './UploadZone';

interface DocumentSidebarProps {
  document: {
    fileName: string;
    documentId: string;
    chunkCount: number;
  } | null;
  onDocumentUpload: (file: File) => Promise<void>;
  onRemoveDocument: () => void;
  isLoading: boolean;
  chunksIndexed: number;
  totalQueries: number;
  lastQueryTime: number;
}

export function DocumentSidebar({
  document,
  onDocumentUpload,
  onRemoveDocument,
  isLoading,
  chunksIndexed,
  totalQueries,
  lastQueryTime,
}: DocumentSidebarProps) {
  return (
    <div className="w-full lg:w-80 border-r border-gray-200 flex flex-col bg-white">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900">DocMind AI</h1>
        <p className="text-sm text-gray-600 mt-1">Smart document Q&A</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Upload Section */}
        <div>
          <h2 className="text-sm font-semibold text-gray-900 mb-4">Upload Document</h2>
          <UploadZone onUpload={onDocumentUpload} isLoading={isLoading} />
        </div>

        {/* Document Info */}
        {document && (
          <div className="space-y-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-medium text-gray-900 truncate">
                    {document.fileName}
                  </h3>
                  <p className="text-xs text-gray-600 mt-1">
                    {document.chunkCount} chunks indexed
                  </p>
                </div>
                <button
                  onClick={onRemoveDocument}
                  disabled={isLoading}
                  className="text-gray-400 hover:text-gray-600 disabled:opacity-50 flex-shrink-0"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Stats */}
            <div className="space-y-3">
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600">Chunks Indexed</p>
                <p className="text-lg font-semibold text-gray-900">{chunksIndexed}</p>
              </div>
              <div className="p-3 bg-gray-50 rounded-lg">
                <p className="text-xs text-gray-600">Total Queries</p>
                <p className="text-lg font-semibold text-gray-900">{totalQueries}</p>
              </div>
              {lastQueryTime > 0 && (
                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-xs text-gray-600">Last Query</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {(lastQueryTime / 1000).toFixed(2)}s
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Info Box */}
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <h4 className="text-sm font-medium text-amber-900 mb-2">How it works</h4>
          <ul className="text-xs text-amber-800 space-y-1.5">
            <li>• Upload a PDF or TXT file</li>
            <li>• Document is split into chunks</li>
            <li>• Embeddings are generated</li>
            <li>• Ask questions about the content</li>
          </ul>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t border-gray-200 p-4 text-center">
        <p className="text-xs text-gray-500">Powered by OpenAI</p>
      </div>
    </div>
  );
}
