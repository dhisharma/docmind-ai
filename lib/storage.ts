import { Conversation, Folder, ChatMessage } from '@/types';

function convKey(userId: string) { return `docmind_convs_${userId}`; }
function folderKey(userId: string) { return `docmind_folders_${userId}`; }

// ── Folders ────────────────────────────────────────────────────────────────

export function getFolders(userId: string): Folder[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(folderKey(userId)) || '[]');
  } catch { return []; }
}

export function saveFolder(userId: string, name: string): Folder {
  const folders = getFolders(userId);
  const folder: Folder = {
    id: `folder_${Date.now()}`,
    name,
    userId,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(folderKey(userId), JSON.stringify([...folders, folder]));
  return folder;
}

export function deleteFolder(userId: string, folderId: string) {
  const folders = getFolders(userId).filter((f) => f.id !== folderId);
  localStorage.setItem(folderKey(userId), JSON.stringify(folders));
  // move conversations out of the deleted folder
  const convs = getConversations(userId).map((c) =>
    c.folderId === folderId ? { ...c, folderId: undefined } : c
  );
  localStorage.setItem(convKey(userId), JSON.stringify(convs));
}

export function renameFolder(userId: string, folderId: string, name: string) {
  const folders = getFolders(userId).map((f) =>
    f.id === folderId ? { ...f, name } : f
  );
  localStorage.setItem(folderKey(userId), JSON.stringify(folders));
}

// ── Conversations ──────────────────────────────────────────────────────────

export function getConversations(userId: string): Conversation[] {
  if (typeof window === 'undefined') return [];
  try {
    return JSON.parse(localStorage.getItem(convKey(userId)) || '[]');
  } catch { return []; }
}

export function createConversation(userId: string, folderId?: string): Conversation {
  const conv: Conversation = {
    id: `conv_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    title: 'New Chat',
    userId,
    folderId,
    messages: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  const all = getConversations(userId);
  localStorage.setItem(convKey(userId), JSON.stringify([conv, ...all]));
  return conv;
}

export function updateConversation(userId: string, id: string, patch: Partial<Conversation>) {
  const all = getConversations(userId).map((c) =>
    c.id === id ? { ...c, ...patch, updatedAt: new Date().toISOString() } : c
  );
  localStorage.setItem(convKey(userId), JSON.stringify(all));
}

export function deleteConversation(userId: string, id: string) {
  const all = getConversations(userId).filter((c) => c.id !== id);
  localStorage.setItem(convKey(userId), JSON.stringify(all));
}

export function addMessage(userId: string, convId: string, message: ChatMessage) {
  const all = getConversations(userId);
  const conv = all.find((c) => c.id === convId);
  if (!conv) return;
  const updated = {
    ...conv,
    messages: [...conv.messages, message],
    // Auto-title from first user message
    title: conv.title === 'New Chat' && message.role === 'user'
      ? message.content.slice(0, 40) + (message.content.length > 40 ? '…' : '')
      : conv.title,
    updatedAt: new Date().toISOString(),
  };
  localStorage.setItem(convKey(userId), JSON.stringify(
    all.map((c) => (c.id === convId ? updated : c))
  ));
  return updated;
}

export function moveConversation(userId: string, convId: string, folderId?: string) {
  updateConversation(userId, convId, { folderId });
}
