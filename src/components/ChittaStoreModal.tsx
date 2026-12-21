import React, { useState } from 'react';
import { Brain, Check, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { MemoryItem, ThemeMode } from '../types/ai';

interface ChittaStoreModalProps {
  isOpen: boolean;
  onClose: () => void;
  memories: MemoryItem[];
  onSaveMemories: (memories: MemoryItem[]) => void;
  theme: ThemeMode;
}

export const ChittaStoreModal: React.FC<ChittaStoreModalProps> = ({
  isOpen,
  onClose,
  memories,
  onSaveMemories,
  theme,
}) => {
  const [search, setSearch] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  if (!isOpen) return null;

  const isDark = theme === 'dark';

  const filtered = memories.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return m.title.toLowerCase().includes(q) || m.content.toLowerCase().includes(q);
  });

  const handleAddOrUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    const now = Date.now();
    if (editingId) {
      onSaveMemories(
        memories.map((m) =>
          m.id === editingId
            ? { ...m, title: title.trim(), content: content.trim(), updatedAt: now }
            : m
        )
      );
      setEditingId(null);
    } else {
      onSaveMemories([
        {
          id: crypto.randomUUID(),
          title: title.trim(),
          content: content.trim(),
          enabled: true,
          createdAt: now,
          updatedAt: now,
        },
        ...memories,
      ]);
    }
    setTitle('');
    setContent('');
  };

  const toggleMemory = (id: string) => {
    onSaveMemories(
      memories.map((m) => (m.id === id ? { ...m, enabled: !m.enabled, updatedAt: Date.now() } : m))
    );
  };

  const deleteMemory = (id: string) => {
    onSaveMemories(memories.filter((m) => m.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setTitle('');
      setContent('');
    }
  };

  const startEdit = (m: MemoryItem) => {
    setEditingId(m.id);
    setTitle(m.title);
    setContent(m.content);
  };

  const activeCount = memories.filter((m) => m.enabled).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Chitta-Store Persistent Memory"
    >
      <div
        className={`w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl border shadow-2xl overflow-hidden ${
          isDark
            ? 'bg-slate-900 border-slate-800 text-slate-100'
            : 'bg-white border-slate-200 text-slate-900'
        }`}
      >
        <div className="px-5 py-4 border-b border-inherit flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Brain size={20} className="text-indigo-400" />
            <div>
              <h2 className="text-base font-semibold">Chitta-Store (Local Persistent Memory)</h2>
              <p className="text-xs opacity-65">
                Stored only in your browser. {activeCount} of {memories.length} active in system prompts.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Chitta-Store"
            className="p-1.5 rounded-lg hover:bg-slate-500/15"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleAddOrUpdate} className="p-4 border-b border-inherit space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Memory label (e.g., Preferred style, Role)"
              className={`sm:w-1/3 px-3 py-2 rounded-xl text-sm border outline-none ${
                isDark
                  ? 'bg-slate-950 border-slate-800 focus:border-indigo-500'
                  : 'bg-slate-50 border-slate-200 focus:border-indigo-500'
              }`}
            />
            <input
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Fact or context to inject when enabled..."
              className={`flex-1 px-3 py-2 rounded-xl text-sm border outline-none ${
                isDark
                  ? 'bg-slate-950 border-slate-800 focus:border-indigo-500'
                  : 'bg-slate-50 border-slate-200 focus:border-indigo-500'
              }`}
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium shrink-0"
            >
              {editingId ? <Check size={15} /> : <Plus size={15} />}
              <span>{editingId ? 'Save' : 'Add'}</span>
            </button>
          </div>
        </form>

        <div className="px-4 py-2.5 border-b border-inherit">
          <div className="relative">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 opacity-50 pointer-events-none"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search memories..."
              className={`w-full pl-8 pr-3 py-1.5 rounded-lg text-xs border outline-none ${
                isDark
                  ? 'bg-slate-950 border-slate-800 focus:border-indigo-500'
                  : 'bg-slate-50 border-slate-200 focus:border-indigo-500'
              }`}
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-sm opacity-60">
              {memories.length === 0
                ? 'No memories saved yet. Add facts or preferences above to ground future chats locally.'
                : 'No matching memories.'}
            </div>
          ) : (
            filtered.map((m) => (
              <div
                key={m.id}
                className={`p-3 rounded-xl border flex items-start gap-3 transition-colors ${
                  isDark
                    ? 'bg-slate-950/70 border-slate-800'
                    : 'bg-slate-50 border-slate-200'
                } ${!m.enabled ? 'opacity-55' : ''}`}
              >
                <input
                  type="checkbox"
                  checked={m.enabled}
                  onChange={() => toggleMemory(m.id)}
                  aria-label={`Toggle ${m.title}`}
                  className="mt-1 accent-indigo-600 cursor-pointer"
                />
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium">{m.title}</div>
                  <div className="text-xs opacity-80 mt-0.5 break-words">{m.content}</div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Edit ${m.title}`}
                    onClick={() => startEdit(m)}
                    className="p-1.5 rounded-lg hover:bg-slate-500/20"
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${m.title}`}
                    onClick={() => deleteMemory(m.id)}
                    className="p-1.5 rounded-lg hover:bg-rose-500/20 hover:text-rose-400"
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
