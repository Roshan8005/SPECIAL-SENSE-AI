/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import {
  ChatMessage,
  Conversation,
  MemoryItem,
  ProviderSettings,
  ThemeMode,
} from './types/ai';
import {
  loadActiveConversationId,
  loadConversations,
  loadMemories,
  loadSettings,
  loadTheme,
  saveActiveConversationId,
  saveConversations,
  saveMemories,
  saveSettings,
  saveTheme,
} from './lib/storage';
import { Sidebar } from './components/Sidebar';
import { ChatWorkspace } from './components/ChatWorkspace';
import { ChittaStoreModal } from './components/ChittaStoreModal';
import { SettingsModal } from './components/SettingsModal';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>(() => loadConversations());
  const [activeId, setActiveId] = useState<string | null>(() => {
    const savedId = loadActiveConversationId();
    const loaded = loadConversations();
    if (savedId && loaded.some((c) => c.id === savedId)) return savedId;
    return loaded[0]?.id ?? null;
  });
  const [memories, setMemories] = useState<MemoryItem[]>(() => loadMemories());
  const [settings, setSettings] = useState<ProviderSettings>(() => loadSettings());
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const [memoriesOpen, setMemoriesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const onInstalled = () => setInstallPrompt(null);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const handleInstallApp = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  useEffect(() => {
    saveConversations(conversations);
  }, [conversations]);

  useEffect(() => {
    saveActiveConversationId(activeId);
  }, [activeId]);

  useEffect(() => {
    saveMemories(memories);
  }, [memories]);

  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveTheme(theme);
  }, [theme]);

  const activeConversation = conversations.find((c) => c.id === activeId) ?? null;

  const createConversation = (initialMessage?: ChatMessage): Conversation => {
    const now = Date.now();
    const conv: Conversation = {
      id: crypto.randomUUID(),
      title: initialMessage ? initialMessage.content.slice(0, 44) || 'New Chat' : 'New Chat',
      createdAt: now,
      updatedAt: now,
      messages: initialMessage ? [initialMessage] : [],
    };
    setConversations((prev) => [conv, ...prev]);
    setActiveId(conv.id);
    return conv;
  };

  const updateConversation = (updated: Conversation) => {
    setConversations((prev) => {
      const exists = prev.some((c) => c.id === updated.id);
      if (!exists) return [updated, ...prev];
      return prev.map((c) => (c.id === updated.id ? updated : c));
    });
  };

  const renameConversation = (id: string, newTitle: string) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === id ? { ...c, title: newTitle, updatedAt: Date.now() } : c))
    );
  };

  const deleteConversation = (id: string) => {
    setConversations((prev) => {
      const next = prev.filter((c) => c.id !== id);
      if (activeId === id) {
        setActiveId(next[0]?.id ?? null);
      }
      return next;
    });
  };

  const activeMemoryCount = memories.filter((m) => m.enabled).length;

  return (
    <div
      className={`h-screen w-screen overflow-hidden flex font-sans transition-colors ${
        theme === 'dark' ? 'bg-slate-950 text-slate-100' : 'bg-white text-slate-900'
      }`}
    >
      <Sidebar
        isOpen={sidebarOpen}
        onCloseMobile={() => setSidebarOpen(false)}
        conversations={conversations}
        activeId={activeId}
        onSelect={(id) => setActiveId(id)}
        onNewChat={() => createConversation()}
        onRename={renameConversation}
        onDelete={deleteConversation}
        onOpenMemories={() => setMemoriesOpen(true)}
        activeMemoryCount={activeMemoryCount}
        onOpenSettings={() => setSettingsOpen(true)}
        canInstall={Boolean(installPrompt)}
        onInstallApp={handleInstallApp}
        theme={theme}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      <ChatWorkspace
        conversation={activeConversation}
        onUpdateConversation={updateConversation}
        onCreateConversation={createConversation}
        settings={settings}
        onSaveSettings={setSettings}
        memories={memories}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenMemories={() => setMemoriesOpen(true)}
        onToggleSidebar={() => setSidebarOpen((s) => !s)}
        theme={theme}
      />

      <ChittaStoreModal
        isOpen={memoriesOpen}
        onClose={() => setMemoriesOpen(false)}
        memories={memories}
        onSaveMemories={setMemories}
        theme={theme}
      />

      <SettingsModal
        isOpen={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onSaveSettings={setSettings}
        theme={theme}
      />
    </div>
  );
}
