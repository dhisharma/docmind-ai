'use client';

import { useState } from 'react';
import { useChat } from '@/contexts/ChatContext';
import {
  Plus, Folder, FolderOpen, MessageSquare, Trash2, MoreHorizontal,
  FolderPlus, ChevronRight, ChevronDown, Pencil,
} from 'lucide-react';

function ConvItem({ conv, isActive, onSelect, onDelete, folders, onMove }: {
  conv: import('@/types').Conversation;
  isActive: boolean;
  onSelect: () => void;
  onDelete: () => void;
  folders: import('@/types').Folder[];
  onMove: (folderId?: string) => void;
}) {
  const [menu, setMenu] = useState(false);
  const [showMove, setShowMove] = useState(false);

  return (
    <div className="relative group flex items-center">
      {/* Select conversation */}
      <button
        onClick={onSelect}
        className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-left text-sm transition-colors min-w-0 ${
          isActive
            ? 'bg-blue-600 text-white'
            : 'text-slate-300 hover:bg-slate-700 hover:text-white'
        }`}
      >
        <MessageSquare className="w-3.5 h-3.5 shrink-0" />
        <span className="flex-1 truncate">{conv.title}</span>
      </button>
      {/* Context menu trigger — sibling, not child, of the select button */}
      <button
        onClick={() => setMenu(!menu)}
        className={`opacity-0 group-hover:opacity-100 p-1 rounded shrink-0 transition-opacity ${
          isActive ? 'text-white hover:bg-blue-500' : 'text-slate-400 hover:bg-slate-600 hover:text-white'
        }`}
      >
        <MoreHorizontal className="w-3.5 h-3.5" />
      </button>

      {menu && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => { setMenu(false); setShowMove(false); }} />
          <div className="absolute left-full top-0 ml-1 w-44 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-50 py-1">
            <button
              onClick={() => { setShowMove(!showMove); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-slate-300 hover:bg-slate-700"
            >
              <FolderPlus className="w-3.5 h-3.5" /> Move to folder
            </button>
            {showMove && (
              <div className="border-t border-slate-700 py-1">
                <button
                  onClick={() => { onMove(undefined); setMenu(false); }}
                  className="w-full px-5 py-1.5 text-xs text-slate-400 hover:bg-slate-700 text-left"
                >
                  No folder
                </button>
                {folders.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => { onMove(f.id); setMenu(false); }}
                    className="w-full px-5 py-1.5 text-xs text-slate-400 hover:bg-slate-700 text-left"
                  >
                    {f.name}
                  </button>
                ))}
              </div>
            )}
            <button
              onClick={() => { onDelete(); setMenu(false); }}
              className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-400 hover:bg-slate-700"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function FolderSection({ folder, convs, activeId, onSelect, onDelete, onRename, allFolders, onMoveConv, onDeleteConv }: {
  folder: import('@/types').Folder;
  convs: import('@/types').Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onDelete: () => void;
  onRename: (name: string) => void;
  allFolders: import('@/types').Folder[];
  onMoveConv: (convId: string, folderId?: string) => void;
  onDeleteConv: (id: string) => void;
}) {
  const [open, setOpen] = useState(true);
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(folder.name);
  const [menu, setMenu] = useState(false);

  function commitRename() {
    if (editName.trim()) onRename(editName.trim());
    setEditing(false);
  }

  return (
    <div>
      <div className="flex items-center gap-1 px-2 py-1 group">
        <button onClick={() => setOpen(!open)} className="flex items-center gap-1.5 flex-1 text-left">
          {open ? <ChevronDown className="w-3 h-3 text-slate-500" /> : <ChevronRight className="w-3 h-3 text-slate-500" />}
          {open ? <FolderOpen className="w-3.5 h-3.5 text-amber-400" /> : <Folder className="w-3.5 h-3.5 text-amber-400" />}
          {editing ? (
            <input
              autoFocus
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onBlur={commitRename}
              onKeyDown={(e) => e.key === 'Enter' && commitRename()}
              className="flex-1 bg-slate-700 text-white text-xs px-1 rounded outline-none"
              onClick={(e) => e.stopPropagation()}
            />
          ) : (
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wide truncate">
              {folder.name}
            </span>
          )}
        </button>
        <div className="relative">
          <button
            onClick={() => setMenu(!menu)}
            className="opacity-0 group-hover:opacity-100 p-0.5 rounded hover:bg-slate-700 text-slate-400"
          >
            <MoreHorizontal className="w-3.5 h-3.5" />
          </button>
          {menu && (
            <>
              <div className="fixed inset-0 z-40" onClick={() => setMenu(false)} />
              <div className="absolute right-0 top-full mt-1 w-36 bg-slate-800 border border-slate-700 rounded-lg shadow-xl z-50 py-1">
                <button
                  onClick={() => { setEditing(true); setMenu(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-slate-300 hover:bg-slate-700"
                >
                  <Pencil className="w-3 h-3" /> Rename
                </button>
                <button
                  onClick={() => { onDelete(); setMenu(false); }}
                  className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-400 hover:bg-slate-700"
                >
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {open && (
        <div className="pl-4 space-y-0.5">
          {convs.map((c) => (
            <ConvItem
              key={c.id}
              conv={c}
              isActive={c.id === activeId}
              onSelect={() => onSelect(c.id)}
              onDelete={() => onDeleteConv(c.id)}
              folders={allFolders}
              onMove={(fid) => onMoveConv(c.id, fid)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function AppSidebar() {
  const {
    conversations, folders, activeId, setActiveId,
    newChat, deleteChat, createFolder, deleteFolder, renameFolder, moveChat,
  } = useChat();
  const [newFolderInput, setNewFolderInput] = useState(false);
  const [folderName, setFolderName] = useState('');

  function submitFolder() {
    if (folderName.trim()) { createFolder(folderName.trim()); setFolderName(''); }
    setNewFolderInput(false);
  }

  const uncategorized = conversations.filter((c) => !c.folderId);

  return (
    <aside className="w-64 shrink-0 bg-slate-900 flex flex-col border-r border-slate-700/50 h-full">
      {/* New chat */}
      <div className="p-3">
        <button
          onClick={() => newChat()}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium transition-colors"
        >
          <Plus className="w-4 h-4" /> New Chat
        </button>
      </div>

      {/* Conversation list */}
      <div className="flex-1 overflow-y-auto px-2 space-y-1 pb-4">
        {/* Folders */}
        {folders.map((f) => (
          <FolderSection
            key={f.id}
            folder={f}
            convs={conversations.filter((c) => c.folderId === f.id)}
            activeId={activeId}
            onSelect={setActiveId}
            onDelete={() => deleteFolder(f.id)}
            onRename={(name) => renameFolder(f.id, name)}
            allFolders={folders}
            onMoveConv={moveChat}
            onDeleteConv={deleteChat}
          />
        ))}

        {/* Uncategorized */}
        {uncategorized.length > 0 && (
          <div>
            {folders.length > 0 && (
              <p className="px-3 py-1 text-xs font-medium text-slate-500 uppercase tracking-wide">
                Other
              </p>
            )}
            <div className="space-y-0.5">
              {uncategorized.map((c) => (
                <ConvItem
                  key={c.id}
                  conv={c}
                  isActive={c.id === activeId}
                  onSelect={() => setActiveId(c.id)}
                  onDelete={() => deleteChat(c.id)}
                  folders={folders}
                  onMove={(fid) => moveChat(c.id, fid)}
                />
              ))}
            </div>
          </div>
        )}

        {conversations.length === 0 && (
          <p className="px-3 py-4 text-xs text-slate-500 text-center">
            No chats yet. Click &quot;New Chat&quot; to start.
          </p>
        )}
      </div>

      {/* New folder */}
      <div className="p-3 border-t border-slate-700/50">
        {newFolderInput ? (
          <div className="flex gap-1">
            <input
              autoFocus
              value={folderName}
              onChange={(e) => setFolderName(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') submitFolder(); if (e.key === 'Escape') setNewFolderInput(false); }}
              placeholder="Folder name…"
              className="flex-1 bg-slate-700 text-white text-sm px-2 py-1.5 rounded-lg outline-none border border-slate-600 focus:border-blue-500"
            />
            <button onClick={submitFolder} className="px-2 py-1 bg-blue-600 rounded-lg text-white text-xs">Add</button>
          </div>
        ) : (
          <button
            onClick={() => setNewFolderInput(true)}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-slate-400 hover:bg-slate-800 hover:text-slate-200 text-sm transition-colors"
          >
            <FolderPlus className="w-4 h-4" /> New Folder
          </button>
        )}
      </div>
    </aside>
  );
}
