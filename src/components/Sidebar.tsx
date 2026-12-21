import React, { useState } from 'react';
import {
  Brain,
  Download,
  MessageSquare,
  Moon,
  Pencil,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
  Trash2,
  X,
} from 'lucide-react';
import { Conversation, ThemeMode } from '../types/ai';
import { exportConversationJson, exportConversationMarkdown } from '../lib/storage';

interface SidebarProps {
  isOpen: boolean;
  onCloseMobile: () => void;
  conversations: Conversation[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onNewChat: () => void;
  onRename: (id: string, newTitle: string) => void;
  onDelete: (id: string) => void;
  onOpenMemories: () => void;
  activeMemoryCount: number;
  onOpenSettings: () => void;
  canInstall?: boolean;
  onInstallApp?: () => void;
  theme: ThemeMode;
  onToggleTheme: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onCloseMobile,
  conversations,
  activeId,
  onSelect,
  onNewChat,
  onRename,
  onDelete,
  onOpenMemories,
  activeMemoryCount,
  onOpenSettings,
  canInstall,
  onInstallApp,
  theme,
  onToggleTheme,
}) => {
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');

  const filtered = conversations.filter((c) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      c.title.toLowerCase().includes(q) ||
      c.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  });

  const activeConv = conversations.find((c) => c.id === activeId) ?? null;

  const commitRename = (id: string) => {
    const trimmed = draftTitle.trim();
    if (trimmed) onRename(id, trimmed);
    setEditingId(null);
  };

  if (!isOpen) return null;

  const isDark = theme === 'dark';

  return (
    <>
      <div
        className="fixed inset-0 bg-black/50 z-30 md:hidden"
        onClick={onCloseMobile}
        aria-hidden="true"
      />
      <aside
        aria-label="Conversation sidebar"
        className={`fixed md:static inset-y-0 left-0 z-40 w-72 shrink-0 flex flex-col border-r transition-colors ${
          isDark
            ? 'bg-slate-950 border-slate-800 text-slate-100'
            : 'bg-slate-50 border-slate-200 text-slate-900'
        }`}
      >
        <div className="p-3.5 flex items-center justify-between border-b border-inherit">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-indigo-600 text-white flex items-center justify-center shadow-sm">
              <Sparkles size={16} />
            </div>
            <div>
              <div className="text-sm font-semibold leading-tight">Special Sense AI</div>
              <div className="text-[11px] opacity-60">Local-First Workspace</div>
            </div>
          </div>
          <button
            type="button"
            onClick={onCloseMobile}
            className="p-1.5 rounded-lg hover:bg-slate-500/15 md:hidden"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        <div className="p-3 space-y-2.5">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium transition-colors shadow-sm"
          >
            <Plus size={16} />
            <span>New Chat</span>
          </button>

          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search chats..."
              aria-label="Search chats"
              className={`w-full pl-8 pr-3 py-1.5 rounded-lg text-xs border outline-none transition-colors ${
                isDark
                  ? 'bg-slate-900 border-slate-800 focus:border-indigo-500 placeholder:text-slate-500'
                  : 'bg-white border-slate-200 focus:border-indigo-500 placeholder:text-slate-400'
              }`}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-2 space-y-1">
          {filtered.length === 0 ? (
            <div className="px-3 py-6 text-center text-xs opacity-50">
              {conversations.length === 0 ? 'No conversations yet.' : 'No matching chats.'}
            </div>
          ) : (
            filtered.map((conv) => {
              const isActive = conv.id === activeId;
              return (
                <div
                  key={conv.id}
                  className={`group flex items-center gap-1.5 px-2.5 py-2 rounded-lg text-sm cursor-pointer transition-colors ${
                    isActive
                      ? isDark
                        ? 'bg-slate-800/90 text-white'
                        : 'bg-indigo-50 text-indigo-950 font-medium'
                      : isDark
                        ? 'hover:bg-slate-900 text-slate-300'
                        : 'hover:bg-slate-200/60 text-slate-700'
                  }`}
                  onClick={() => {
                    if (editingId !== conv.id) {
                      onSelect(conv.id);
                      onCloseMobile();
                    }
                  }}
                >
                  <MessageSquare size={14} className="shrink-0 opacity-60" />
                  {editingId === conv.id ? (
                    <input
                      type="text"
                      value={draftTitle}
                      autoFocus
                      onChange={(e) => setDraftTitle(e.target.value)}
                      onBlur={() => commitRename(conv.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') commitRename(conv.id);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      onClick={(e) => e.stopPropagation()}
                      className="flex-1 min-w-0 bg-transparent border-b border-indigo-500 outline-none text-xs py-0.5"
                    />
                  ) : (
                    <span className="flex-1 truncate text-xs">{conv.title}</span>
                  )}

                  {editingId !== conv.id && (
                    <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button
                        type="button"
                        aria-label={`Rename ${conv.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingId(conv.id);
                          setDraftTitle(conv.title);
                        }}
                        className="p-1 rounded hover:bg-slate-500/20"
                      >
                        <Pencil size={12} />
                      </button>
                      <button
                        type="button"
                        aria-label={`Delete ${conv.title}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onDelete(conv.id);
                        }}
                        className="p-1 rounded hover:bg-rose-500/20 hover:text-rose-400"
                      >
                        <Trash2 size={12} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {activeConv && activeConv.messages.length > 0 && (
          <div className="px-3 py-2 border-t border-inherit flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => exportConversationMarkdown(activeConv)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs border transition-colors ${
                isDark
                  ? 'border-slate-800 hover:bg-slate-900'
                  : 'border-slate-200 hover:bg-white'
              }`}
            >
              <Download size={12} />
              <span>Export .md</span>
            </button>
            <button
              type="button"
              onClick={() => exportConversationJson(activeConv)}
              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs border transition-colors ${
                isDark
                  ? 'border-slate-800 hover:bg-slate-900'
                  : 'border-slate-200 hover:bg-white'
              }`}
            >
              <Download size={12} />
              <span>Export .json</span>
            </button>
          </div>
        )}

        <div className="p-3 border-t border-inherit space-y-1.5">
          <button
            type="button"
            onClick={onOpenMemories}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
              isDark ? 'hover:bg-slate-900' : 'hover:bg-slate-200/70'
            }`}
          >
            <span className="flex items-center gap-2">
              <Brain size={15} className="text-indigo-400" />
              <span>Chitta-Store Memory</span>
            </span>
            <span className="px-1.5 py-0.5 rounded-full text-[11px] bg-indigo-500/15 text-indigo-400">
              {activeMemoryCount}
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenSettings}
              className={`flex-1 flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                isDark ? 'hover:bg-slate-900' : 'hover:bg-slate-200/70'
              }`}
            >
              <Settings size={15} />
              <span>Settings</span>
            </button>
            <button
              type="button"
              onClick={onToggleTheme}
              aria-label="Toggle dark or light theme"
              className={`p-2 rounded-lg transition-colors ${
                isDark ? 'hover:bg-slate-900' : 'hover:bg-slate-200/70'
              }`}
            >
              {isDark ? <Sun size={15} /> : <Moon size={15} />}
            </button>
          </div>

          {canInstall && onInstallApp && (
            <button
              type="button"
              onClick={onInstallApp}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium bg-indigo-600/15 text-indigo-400 hover:bg-indigo-600/25 transition-colors"
            >
              <Download size={14} />
              <span>Install App</span>
            </button>
          )}
        </div>
      </aside>
    </>
  );
};
