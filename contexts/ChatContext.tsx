'use client';

import { createContext, useContext, useEffect, useState, useCallback, ReactNode } from 'react';
import { Conversation, Folder, ChatMessage, Citation } from '@/types';
import {
  getConversations, createConversation, updateConversation, deleteConversation,
  getFolders, saveFolder, deleteFolder as storageDeleteFolder, renameFolder as storageRenameFolder,
  addMessage, moveConversation,
} from '@/lib/storage';
import { useAuth } from './AuthContext';

interface ChatContextValue {
  conversations: Conversation[];
  folders: Folder[];
  activeId: string | null;
  activeConv: Conversation | null;
  selectedCitation: Citation | null;
  setActiveId: (id: string | null) => void;
  newChat: (folderId?: string) => void;
  deleteChat: (id: string) => void;
  createFolder: (name: string) => void;
  deleteFolder: (id: string) => void;
  renameFolder: (id: string, name: string) => void;
  moveChat: (convId: string, folderId?: string) => void;
  setDocumentForActive: (documentId: string, fileName: string, chunkCount: number) => void;
  sendMessage: (question: string) => Promise<void>;
  setSelectedCitation: (c: Citation | null) => void;
  isStreaming: boolean;
}

const ChatContext = createContext<ChatContextValue | null>(null);

export function ChatProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [selectedCitation, setSelectedCitation] = useState<Citation | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);

  // Reload from localStorage whenever user changes
  useEffect(() => {
    if (!user) { setConversations([]); setFolders([]); setActiveId(null); return; }
    const convs = getConversations(user.id);
    const fols = getFolders(user.id);
    setConversations(convs);
    setFolders(fols);
    setActiveId(convs[0]?.id ?? null);
  }, [user]);

  const refresh = useCallback(() => {
    if (!user) return;
    setConversations(getConversations(user.id));
    setFolders(getFolders(user.id));
  }, [user]);

  const activeConv = conversations.find((c) => c.id === activeId) ?? null;

  function newChat(folderId?: string) {
    if (!user) return;
    const conv = createConversation(user.id, folderId);
    refresh();
    setActiveId(conv.id);
  }

  function deleteChat(id: string) {
    if (!user) return;
    deleteConversation(user.id, id);
    refresh();
    setActiveId((prev) => {
      if (prev !== id) return prev;
      const remaining = getConversations(user.id);
      return remaining[0]?.id ?? null;
    });
  }

  function createFolder(name: string) {
    if (!user) return;
    saveFolder(user.id, name);
    refresh();
  }

  function deleteFolder(id: string) {
    if (!user) return;
    storageDeleteFolder(user.id, id);
    refresh();
  }

  function renameFolder(id: string, name: string) {
    if (!user) return;
    storageRenameFolder(user.id, id, name);
    refresh();
  }

  function moveChat(convId: string, folderId?: string) {
    if (!user) return;
    moveConversation(user.id, convId, folderId);
    refresh();
  }

  function setDocumentForActive(documentId: string, fileName: string, chunkCount: number) {
    if (!user || !activeId) return;
    updateConversation(user.id, activeId, { documentId, fileName, chunkCount });
    refresh();
  }

  const sendMessage = useCallback(async (question: string) => {
    if (!user || !activeConv?.documentId || isStreaming) return;
    setIsStreaming(true);

    const userMsg: ChatMessage = {
      id: `msg_${Date.now()}`,
      role: 'user',
      content: question,
      timestamp: new Date(),
    };
    addMessage(user.id, activeConv.id, userMsg);
    refresh();

    try {
      const res = await fetch('/api/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, documentId: activeConv.documentId }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to get answer');
      }

      const reader = res.body!.getReader();
      const decoder = new TextDecoder();
      let content = '';
      const assistantMsgId = `msg_${Date.now() + 1}`;

      // Add placeholder assistant message
      const placeholder: ChatMessage = {
        id: assistantMsgId,
        role: 'assistant',
        content: '',
        timestamp: new Date(),
      };
      addMessage(user.id, activeConv.id, placeholder);
      refresh();

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        content += decoder.decode(value, { stream: true });

        // Update the live message in state (not persisted until done)
        setConversations((prev) =>
          prev.map((c) =>
            c.id === activeConv.id
              ? {
                  ...c,
                  messages: c.messages.map((m) =>
                    m.id === assistantMsgId ? { ...m, content } : m
                  ),
                }
              : c
          )
        );
      }

      // Persist final message
      const updated = getConversations(user.id);
      const conv = updated.find((c) => c.id === activeConv.id);
      if (conv) {
        const finalMsgs = conv.messages.map((m) =>
          m.id === assistantMsgId ? { ...m, content } : m
        );
        updateConversation(user.id, activeConv.id, { messages: finalMsgs });
        refresh();
      }
    } catch (err) {
      const errMsg: ChatMessage = {
        id: `msg_err_${Date.now()}`,
        role: 'assistant',
        content: `Error: ${err instanceof Error ? err.message : 'Something went wrong'}`,
        timestamp: new Date(),
      };
      addMessage(user.id, activeConv.id, errMsg);
      refresh();
    } finally {
      setIsStreaming(false);
    }
  }, [user, activeConv, isStreaming, refresh]);

  return (
    <ChatContext.Provider value={{
      conversations, folders, activeId, activeConv, selectedCitation,
      setActiveId, newChat, deleteChat, createFolder, deleteFolder,
      renameFolder, moveChat, setDocumentForActive, sendMessage,
      setSelectedCitation, isStreaming,
    }}>
      {children}
    </ChatContext.Provider>
  );
}

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) throw new Error('useChat must be used inside ChatProvider');
  return ctx;
}
