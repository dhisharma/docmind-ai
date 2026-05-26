'use client';

import { useState, useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ChatProvider, useChat } from '@/contexts/ChatContext';
import { AuthModal } from '@/components/AuthModal';
import { AppHeader } from '@/components/AppHeader';
import { AppSidebar } from '@/components/AppSidebar';
import { ChatPanel } from '@/components/ChatPanel';
import { SourcesPanel } from '@/components/SourcesPanel';
import { UploadZone } from '@/components/UploadZone';
import { Citation } from '@/types';

function UploadModal({ onClose }: { onClose: () => void }) {
  const { setDocumentForActive } = useChat();
  const [isLoading, setIsLoading] = useState(false);

  const handleUpload = useCallback(async (file: File) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Upload failed');
      }
      const data = await res.json();
      setDocumentForActive(data.documentId, data.fileName, data.chunkCount);
      onClose();
    } finally {
      setIsLoading(false);
    }
  }, [setDocumentForActive, onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <UploadZone onUpload={handleUpload} isLoading={isLoading} onClose={onClose} />
    </div>
  );
}

function AppShell() {
  const { activeConv, sendMessage, setSelectedCitation, selectedCitation } = useChat();
  const [showUpload, setShowUpload] = useState(false);
  const [citation, setCitation] = useState<Citation | null>(null);

  const handleCitationClick = useCallback((c: Citation) => {
    setCitation(c);
    setSelectedCitation(c);
  }, [setSelectedCitation]);

  const handleCloseSource = useCallback(() => {
    setCitation(null);
    setSelectedCitation(null);
  }, [setSelectedCitation]);

  // Keep local citation in sync with context
  const displayCitation = selectedCitation ?? citation;

  return (
    <div className="flex flex-col h-full">
      <AppHeader />
      <div className="flex flex-1 overflow-hidden">
        <AppSidebar />

        <main className="flex-1 flex overflow-hidden">
          {activeConv ? (
            <ChatPanel
              documentId={activeConv.documentId ?? null}
              fileName={activeConv.fileName}
              messages={activeConv.messages}
              onSendMessage={sendMessage}
              onCitationClick={handleCitationClick}
              onUploadClick={() => setShowUpload(true)}
              isLoading={false}
            />
          ) : (
            <div className="flex-1 flex items-center justify-center bg-white dark:bg-slate-950">
              <div className="text-center">
                <p className="text-slate-500 dark:text-slate-400 text-sm">
                  Select a chat or create a new one
                </p>
              </div>
            </div>
          )}

          {displayCitation && (
            <SourcesPanel citation={displayCitation} onClose={handleCloseSource} />
          )}
        </main>
      </div>

      {showUpload && <UploadModal onClose={() => setShowUpload(false)} />}
    </div>
  );
}

export default function Home() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="h-full flex items-center justify-center bg-white dark:bg-slate-950">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) return <AuthModal />;

  return (
    <ChatProvider>
      <AppShell />
    </ChatProvider>
  );
}
